import { useState, useEffect } from 'react';
import type { Car, EquipmentGroup } from '../types/car';
import {
  formatBodyType,
  formatTransmission,
  formatColor,
  formatEngineVolume,
  formatEngineType,
} from '../utils/format';

interface UseCarsResult {
  cars: Car[];
  loading: boolean;
  error: string | null;
  total: number;
  updatedAt: string | null;
}

// In-memory cache so navigating between Catalog and CarDetailRoute is instant
let cachedCars: Car[] = [];
let hasLoadedCars = false;
let ongoingFetch: Promise<Car[]> | null = null;

export function parseXmlToCars(xmlText: string): Car[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");
  const vehicleNodes = xmlDoc.querySelectorAll("vehicle, car, offer, item");
  const parsedCars: Car[] = [];

  vehicleNodes.forEach((v) => {
    const data: Record<string, string> = {};
    for (let i = 0; i < v.children.length; i++) {
      const child = v.children[i];
      const tag = child.tagName.toLowerCase();
      // Do not flatten complex nested nodes like equipment or photos into simple strings
      if (tag !== "equipment" && tag !== "photos") {
        data[tag] = child.textContent?.trim() || "";
      }
    }

    const photos: string[] = [];
    const photoNodes = v.getElementsByTagName("photo");
    for (let i = 0; i < photoNodes.length; i++) {
      if (photoNodes[i].textContent) photos.push(photoNodes[i].textContent!.trim());
    }
    const pictureNodes = v.getElementsByTagName("picture");
    for (let i = 0; i < pictureNodes.length; i++) {
      if (pictureNodes[i].textContent) photos.push(pictureNodes[i].textContent!.trim());
    }

    // Parse structured <equipment><group name="..."><element>...</element></group></equipment>
    const equipmentGroups: EquipmentGroup[] = [];
    const equipmentNode = v.querySelector("equipment");
    if (equipmentNode) {
      const groupNodes = equipmentNode.querySelectorAll("group");
      groupNodes.forEach((g) => {
        const groupName = g.getAttribute("name")?.trim() || "Оснащение";
        const items: string[] = [];
        const elementNodes = g.querySelectorAll("element");
        elementNodes.forEach((el) => {
          const val = el.textContent?.trim();
          if (val) items.push(val);
        });
        if (items.length > 0) {
          equipmentGroups.push({ name: groupName, items });
        }
      });
    }

    const rawBrand = data["brand"] || data["mark"] || data["make"] || "Unknown";
    const rawModel = data["model"] || data["folder"] || "Unknown";
    const isHunter = rawModel.toUpperCase().includes("HUNTER");

    const price = parseInt(data["price"], 10) || 0;
    const tradeinDiscount = isHunter ? 800000 : (parseInt(data["tradeindiscount"], 10) || 0);
    const creditDiscount = isHunter ? 0 : (parseInt(data["creditdiscount"], 10) || 0);
    const insuranceDiscount = isHunter ? 0 : (parseInt(data["insurancediscount"], 10) || 0);
    const totalDiscount = tradeinDiscount + creditDiscount + insuranceDiscount;
    const rawPriceWithDiscount = parseInt(data["pricewithdiscount"], 10) || 0;
    const priceWithDiscount = isHunter
      ? Math.max(price - totalDiscount, 0)
      : (rawPriceWithDiscount > 0 ? rawPriceWithDiscount : Math.max(price - totalDiscount, 0));

    // Extract power from <enginePower> or fallback to modification string "(181 л.с.)"
    let enginePower = data["enginepower"] || "";
    if (!enginePower && data["modification"]) {
      const match = data["modification"].match(/\((\d+)\s*л\.с\.\)/i);
      if (match) enginePower = match[1];
    }

    const car: Car = {
      id: data["vin"] || data["id"] || Math.random().toString(),
      dealer: data["dealer"] || "Changan Центр Прагматика",
      vin: data["vin"] || "",
      brand: rawBrand,
      model: rawModel,
      generation: data["generation"] || "",
      modification: data["modification"] || "",
      year: data["year"] || "",
      price,
      priceWithDiscount,
      creditDiscount,
      tradeinDiscount,
      insuranceDiscount,
      totalDiscount,
      photos,
      bodyType: formatBodyType(data["bodytype"] || data["bodyconfiguration"] || ""),
      bodyConfiguration: formatBodyType(data["bodyconfiguration"] || data["bodytype"] || ""),
      doors: data["bodydoorcount"] || "",
      color: formatColor(data["bodycolor"] || ""),
      drive: data["drivetype"] || data["drive"] || "",
      transmission: formatTransmission(data["gearboxtype"] || data["gearbox"] || ""),
      engineVolume: formatEngineVolume(data["enginevolume"] || ""),
      enginePower: enginePower ? `${enginePower} л.с.` : "",
      engineType: formatEngineType(data["enginetype"] || "petrol"),
      mileage: parseInt(data["mileage"], 10) || 0,
      complectation: data["complectation"] || "",
      availability: data["availability"] || "available",
      equipmentGroups,
      description: data["description"] || "",
    };

    const brandCheck = car.brand.toLowerCase();
    if (brandCheck.includes('changan') || brandCheck.includes('чанган')) {
      parsedCars.push(car);
    }
  });

  return parsedCars;
}

async function fetchXmlWithFallback(): Promise<string> {
  // First try proxy endpoint with 6s timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch('/proxy.php', { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const text = await res.text();
      if (text.includes('<vehicle')) {
        return text;
      }
    }
  } catch {
    // Proxy failed or timed out, will proceed to static fallback
  }

  // Fallback to pre-cached static XML feed
  const fallbackRes = await fetch('/changan-feed.xml');
  if (!fallbackRes.ok) {
    throw new Error(`HTTP ${fallbackRes.status}`);
  }
  return fallbackRes.text();
}

export function useCars(): UseCarsResult {
  const [cars, setCars] = useState<Car[]>(cachedCars);
  const [loading, setLoading] = useState<boolean>(!hasLoadedCars);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If cars are already cached and available, no need to re-fetch
    if (hasLoadedCars && cachedCars.length > 0) {
      setCars(cachedCars);
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function loadCars() {
      try {
        if (!ongoingFetch) {
          ongoingFetch = (async () => {
            const xmlText = await fetchXmlWithFallback();
            const parsed = parseXmlToCars(xmlText);
            if (parsed.length > 0) {
              cachedCars = parsed;
              hasLoadedCars = true;
            }
            return parsed;
          })();
        }

        const result = await ongoingFetch;
        if (isMounted) {
          setCars(result);
          setLoading(false);
          setError(null);
        }
      } catch (err) {
        ongoingFetch = null;
        if (isMounted) {
          console.error("Ошибка при загрузке фида:", err);
          setError((err as Error).message);
          setLoading(false);
        }
      }
    }

    loadCars();

    return () => {
      isMounted = false;
    };
  }, []);

  return { cars, loading, error, total: cars.length, updatedAt: null };
}
