import { useState } from "react";
import { Tag, ExternalLink, ArrowRight } from "lucide-react";
import { Car } from "../../types/car";
import { formatPrice, formatDrive, getCarTitle } from "../../utils/format";
import PhotoSlider from "./PhotoSlider";
import RollingNumber from "../RollingNumber";
import SnowCap, { CardIcicles } from "../SnowCap";
import { useFestive } from "../../context/FestiveContext";

interface CarCardProps {
  car: Car;
  onBook: (car: Car) => void;
}

interface DiscountState {
  tradein: boolean;
  credit: boolean;
  insurance: boolean;
}

const getNumber = (val: unknown): number => {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const obj = typeof val === "object" ? (val as Record<string, unknown>) : null;
  const str = obj && obj._ ? String(obj._) : String(val);
  const cleaned = str.replace(/\D/g, "");
  return Number(cleaned) || 0;
};

export default function CarCard({ car, onBook }: CarCardProps) {
  const { enabled: festiveEnabled } = useFestive();
  const [discounts, setDiscounts] = useState<DiscountState>({
    tradein: true,
    credit: true,
    insurance: true,
  });

  const isHunter = String(car.model || "").toUpperCase().includes("HUNTER");

  const tDiscount = isHunter ? 800000 : getNumber(car.tradeinDiscount);
  const cDiscount = isHunter ? 0 : getNumber(car.creditDiscount);
  const iDiscount = isHunter ? 0 : getNumber(car.insuranceDiscount);
  const bPrice = getNumber(car.price);

  const hasDiscounts = tDiscount > 0 || cDiscount > 0 || iDiscount > 0;

  const selectedDiscount =
    (discounts.tradein ? tDiscount : 0) +
    (discounts.credit ? cDiscount : 0) +
    (discounts.insurance ? iDiscount : 0);

  const finalPrice = Math.max(bPrice - selectedDiscount, 0);
  const hasAnyDiscount = selectedDiscount > 0;

  function toggle(key: keyof DiscountState) {
    setDiscounts((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const title = getCarTitle(car);

  const isUniS = String(car.model || "").toUpperCase().includes("UNI-S");
  const is4WD =
    String(car.modification || "").toUpperCase().includes("4WD") ||
    String(car.model || "").toUpperCase().includes("4WD");
  const is2026 = String(car.year || "") === "2026";
  const showNewBadge = isUniS && is4WD && is2026;

  const specItems = [
    car.year,
    car.engineVolume,
    car.enginePower,
    car.transmission,
    car.drive ? formatDrive(car.drive) : "",
    car.color,
  ].filter(Boolean);

  return (
    <div className="relative bg-white rounded-lg border border-zinc-200/90 hover:border-zinc-300 shadow-xs hover:shadow-lg hover:shadow-zinc-900/5 transition-all duration-200 hover:-translate-y-0.5 overflow-visible flex flex-col group">
      <CardIcicles />
      <div className="relative overflow-hidden rounded-t-lg">
        <PhotoSlider photos={car.photos} alt={title} />
        <div
          className={`absolute ${festiveEnabled ? "top-7" : "top-3"} left-3 z-[2] pointer-events-none bg-white/95 backdrop-blur-md text-zinc-900 border border-zinc-200/80 text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-2xs transition-[top] duration-200`}
        >
          В наличии с ЭПТС
        </div>
        {(car.vin || car.id) && (
          <button
            onClick={() => {
              const carId = car.vin || car.id;
              window.history.pushState({}, "", `/car/${encodeURIComponent(carId)}`);
              window.dispatchEvent(new PopStateEvent("popstate"));
            }}
            className="absolute bottom-3 right-3 z-[2] bg-white/95 hover:bg-white text-zinc-900 border border-zinc-200/90 text-xs font-semibold px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors backdrop-blur-md cursor-pointer shadow-xs"
            aria-label="Подробнее об автомобиле"
          >
            <ExternalLink size={12} className="text-orange-600" />
            <span>Подробнее</span>
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <div className="mb-3">
          {car.complectation && (
            <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-600 mb-0.5 truncate">
              Комплектация {car.complectation}
            </div>
          )}
          <h3
            onClick={() => {
              const carId = car.vin || car.id;
              if (carId) {
                window.history.pushState({}, "", `/car/${encodeURIComponent(carId)}`);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }
            }}
            className="font-bold text-zinc-900 text-lg leading-snug tracking-tight flex items-center gap-2 flex-wrap cursor-pointer hover:text-orange-600 transition-colors"
          >
            <span>
              {car.brand} {car.model}
            </span>
            {showNewBadge && (
              <span className="text-orange-600 text-[11px] font-bold uppercase tracking-wider">
                · 2026 NEW
              </span>
            )}
          </h3>
          {car.modification && (
            <p className="text-zinc-500 text-xs mt-0.5 truncate">{car.modification}</p>
          )}
        </div>

        {/* Clean unboxed metadata with typographic separators */}
        {specItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mb-4 text-xs text-zinc-500 pb-3.5 border-b border-zinc-100">
            {specItems.map((spec, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span className="text-zinc-300" aria-hidden="true">
                    ·
                  </span>
                )}
                <span>{spec}</span>
              </span>
            ))}
          </div>
        )}

        {hasDiscounts && (
          <div className="mb-4 p-3 bg-zinc-50/90 rounded-md border border-zinc-200/80">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1.5">
              <Tag size={11} className="text-orange-600" />
              <span>Программы выгоды</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {tDiscount > 0 && (
                <label className="flex items-center justify-between cursor-pointer group/cb">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={discounts.tradein}
                      onChange={() => toggle("tradein")}
                      className="w-3.5 h-3.5 accent-orange-600 cursor-pointer rounded"
                    />
                    <span className="text-xs text-zinc-700 group-hover/cb:text-zinc-950 transition-colors">
                      {isHunter ? "Лизинг" : "Трейд-ин"}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                    −{formatPrice(tDiscount)}
                  </span>
                </label>
              )}
              {cDiscount > 0 && (
                <label className="flex items-center justify-between cursor-pointer group/cb">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={discounts.credit}
                      onChange={() => toggle("credit")}
                      className="w-3.5 h-3.5 accent-orange-600 cursor-pointer rounded"
                    />
                    <span className="text-xs text-zinc-700 group-hover/cb:text-zinc-950 transition-colors">
                      Кредит
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                    −{formatPrice(cDiscount)}
                  </span>
                </label>
              )}
              {iDiscount > 0 && (
                <label className="flex items-center justify-between cursor-pointer group/cb">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={discounts.insurance}
                      onChange={() => toggle("insurance")}
                      className="w-3.5 h-3.5 accent-orange-600 cursor-pointer rounded"
                    />
                    <span className="text-xs text-zinc-700 group-hover/cb:text-zinc-950 transition-colors">
                      Страхование
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                    −{formatPrice(iDiscount)}
                  </span>
                </label>
              )}
            </div>
          </div>
        )}

        <div className="mt-auto pt-1">
          <div className="mb-3.5">
            <div className="flex items-end justify-between">
              <div>
                {hasAnyDiscount ? (
                  <>
                    <div className="text-zinc-400 text-xs line-through leading-none mb-1 tabular-nums">
                      {formatPrice(bPrice)}
                    </div>
                    <div className="text-2xl font-bold text-zinc-900 leading-none tracking-tight tabular-nums">
                      <RollingNumber value={finalPrice} />
                      <a
                        href="/#price-disclaimer"
                        className="text-orange-500 text-xs font-bold align-super ml-0.5 hover:text-orange-600 transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById("price-disclaimer")?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        *
                      </a>
                    </div>
                    <div className="text-emerald-600 text-xs font-semibold mt-1 tabular-nums">
                      <RollingNumber value={selectedDiscount} prefix="Выгода −" />
                    </div>
                  </>
                ) : (
                  <div className="text-2xl font-bold text-zinc-900 leading-none tracking-tight tabular-nums">
                    <RollingNumber value={bPrice} />
                    <a
                      href="/#price-disclaimer"
                      className="text-orange-500 text-xs font-bold align-super ml-0.5 hover:text-orange-600 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById("price-disclaimer")?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      *
                    </a>
                  </div>
                )}
              </div>
            </div>
            <p className="text-[11px] leading-snug text-zinc-400 mt-1.5">
              *стоимость указана без учета дополнительного оборудования с учетом всех выгод
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                const carId = car.vin || car.id;
                if (carId) {
                  window.history.pushState({}, "", `/car/${encodeURIComponent(carId)}`);
                  window.dispatchEvent(new PopStateEvent("popstate"));
                }
              }}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold py-2.5 px-3 rounded-md transition-colors text-xs sm:text-sm flex items-center justify-center"
            >
              Подробнее
            </button>
            <button
              onClick={() => onBook(car)}
              className="relative w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold py-2.5 px-3 rounded-md transition-all duration-150 shadow-2xs flex items-center justify-center gap-1.5 text-xs sm:text-sm group/btn"
            >
              <SnowCap variant="button" />
              <span>Бронь</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
