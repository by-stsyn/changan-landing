import { useEffect, useRef } from "react";
import { MapPin, Phone, Clock, Navigation } from "lucide-react";

// Точные координаты Чанган Центра «Прагматика» Купчино:
// г. Санкт-Петербург, ул. Малая Балканская, д. 57
const DEALER_COORDINATES: [number, number] = [59.828923, 30.426226];
const DEALER_CITY = "Санкт-Петербург";
const DEALER_ADDRESS = "г. Санкт-Петербург, ул. Малая Балканская, д. 57";
const DEALER_TITLE = "Чанган Центр «Прагматика» Купчино";
const DEALER_PHONE = "+7 (812) 760-85-08";
const DEALER_HOURS = "Ежедневно с 9:00 до 21:00 (без выходных)";

const YANDEX_MAPS_SCRIPT_ID = "yandex-maps-api-script";
const YANDEX_MAPS_API_URL = "https://api-maps.yandex.ru/2.1/?lang=ru_RU";

declare global {
  interface Window {
    ymaps?: {
      ready: (callback: () => void) => void;
      Map: new (
        element: HTMLElement,
        state: {
          center: [number, number];
          zoom: number;
          controls?: string[];
        },
        options?: Record<string, unknown>
      ) => {
        geoObjects: {
          add: (object: unknown) => void;
        };
        behaviors: {
          disable: (behavior: string | string[]) => void;
        };
        destroy: () => void;
      };
      Placemark: new (
        coords: [number, number],
        properties?: Record<string, unknown>,
        options?: Record<string, unknown>
      ) => unknown;
    };
  }
}

function loadYandexMapsApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }

    if (window.ymaps && typeof window.ymaps.ready === "function") {
      window.ymaps.ready(() => resolve());
      return;
    }

    const existingScript = document.getElementById(
      YANDEX_MAPS_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (existingScript) {
      const handleLoad = () => {
        if (window.ymaps) {
          window.ymaps.ready(() => resolve());
        } else {
          resolve();
        }
      };
      existingScript.addEventListener("load", handleLoad, { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Yandex Maps load error")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.id = YANDEX_MAPS_SCRIPT_ID;
    script.type = "text/javascript";
    script.async = true;
    script.src = YANDEX_MAPS_API_URL;
    script.onload = () => {
      if (window.ymaps) {
        window.ymaps.ready(() => resolve());
      } else {
        resolve();
      }
    };
    script.onerror = () => reject(new Error("Yandex Maps script failed to load"));
    document.head.appendChild(script);
  });
}

export function YandexMapEmbed() {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    let mapInstance: {
      geoObjects: { add: (object: unknown) => void };
      behaviors: { disable: (behavior: string | string[]) => void };
      destroy: () => void;
    } | null = null;

    loadYandexMapsApi()
      .then(() => {
        if (!isMounted || !mapRef.current || !window.ymaps) return;

        window.ymaps.ready(() => {
          if (!isMounted || !mapRef.current || !window.ymaps) return;

          mapRef.current.innerHTML = "";

          mapInstance = new window.ymaps.Map(
            mapRef.current,
            {
              center: DEALER_COORDINATES,
              zoom: 16,
              controls: ["zoomControl"],
            },
            {
              suppressMapOpenBlock: true,
              yandexMapDisablePoiInteractivity: true, // отключает клики по чужим организациям на карте
            }
          );

          const placemark = new window.ymaps.Placemark(
            DEALER_COORDINATES,
            {
              iconCaption: DEALER_TITLE,
              balloonContentHeader: `<strong>${DEALER_TITLE}</strong>`,
              balloonContentBody: `${DEALER_ADDRESS}<br/>${DEALER_HOURS}`,
              balloonContentFooter: `<a href="tel:+78127608508" style="color:#ea580c;font-weight:700;text-decoration:none;">${DEALER_PHONE}</a>`,
              hintContent: `${DEALER_TITLE} — ${DEALER_ADDRESS}`,
            },
            {
              preset: "islands#orangeAutoIcon",
              iconColor: "#ea580c",
            }
          );

          mapInstance.geoObjects.add(placemark);
        });
      })
      .catch(() => {
        // Ошибки сети или блокировщиков тихо игнорируем
      });

    return () => {
      isMounted = false;
      if (mapInstance) {
        try {
          mapInstance.destroy();
        } catch {
          // ignore cleanup error
        }
        mapInstance = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-zinc-100 rounded-lg overflow-hidden border border-zinc-200/90 shadow-xs">
      <div ref={mapRef} className="w-full h-full min-h-[400px]" />
    </div>
  );
}

export default function Contacts() {
  return (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
      <div className="lg:col-span-5 bg-zinc-50 border border-zinc-200/90 rounded-lg p-5 sm:p-7 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
            <Navigation className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Контакты дилерского центра</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight leading-snug">
            {DEALER_TITLE}
          </h3>

          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
            Приглашаем вас на персональный тест-драйв и осмотр автомобилей в наличии в {DEALER_CITY}е. Удобная парковка для клиентов прямо у входа в дилерский центр.
          </p>

          <div className="space-y-3.5 pt-2 border-t border-zinc-200/80">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-white border border-zinc-200 flex items-center justify-center text-orange-600 shrink-0 mt-0.5">
                <MapPin size={15} />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Адрес дилерского центра:</div>
                <div className="text-sm font-semibold text-zinc-900">
                  {DEALER_ADDRESS}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-white border border-zinc-200 flex items-center justify-center text-orange-600 shrink-0 mt-0.5">
                <Clock size={15} />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Время работы салона и сервиса:</div>
                <div className="text-sm font-semibold text-zinc-900 tabular-nums">
                  {DEALER_HOURS}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-white border border-zinc-200 flex items-center justify-center text-orange-600 shrink-0 mt-0.5">
                <Phone size={15} />
              </div>
              <div>
                <div className="text-xs text-zinc-500">Телефон отдела продаж:</div>
                <a
                  href="tel:+78127608508"
                  className="text-base font-bold text-zinc-900 hover:text-orange-600 transition-colors tabular-nums"
                >
                  {DEALER_PHONE}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <a
            href="tel:+78127608508"
            className="w-full inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3 px-5 rounded-md text-xs sm:text-sm transition-colors"
          >
            <Phone size={15} className="text-orange-500" />
            <span>Позвонить в отдел продаж</span>
          </a>
        </div>
      </div>

      <div className="lg:col-span-7">
        <YandexMapEmbed />
      </div>
    </div>
  );
}
