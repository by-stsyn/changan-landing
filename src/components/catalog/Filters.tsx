import { SlidersHorizontal, X } from "lucide-react";
import { Car, Filters as FiltersType } from "../../types/car";
import { formatPrice } from "../../utils/format";
import SnowCap from "../SnowCap";

interface FiltersProps {
  cars: Car[];
  filters: FiltersType;
  onChange: (filters: FiltersType) => void;
}

export default function Filters({ cars, filters, onChange }: FiltersProps) {
  const models = Array.from(new Set(cars.map((c) => c.model).filter(Boolean))).sort();
  const bodyTypes = Array.from(new Set(cars.map((c) => c.bodyType).filter(Boolean))).sort();
  const prices = cars.map((c) => c.priceWithDiscount || c.price).filter((p) => p > 0);
  const globalMin = prices.length ? Math.min(...prices) : 0;
  const globalMax = prices.length ? Math.max(...prices) : 20000000;

  const hasActiveFilters =
    filters.model !== "" ||
    filters.bodyType !== "" ||
    filters.priceMin > globalMin ||
    (filters.priceMax > 0 && filters.priceMax < globalMax);

  function reset() {
    onChange({ model: "", priceMin: 0, priceMax: 0, bodyType: "" });
  }

  return (
    <div className="relative bg-white rounded-lg border border-zinc-200/90 shadow-xs p-5 mb-9">
      <SnowCap variant="card" />
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2 text-zinc-900 font-semibold text-sm">
          <SlidersHorizontal size={15} className="text-orange-600" />
          <span>Параметры подбора</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-orange-600 transition-colors"
          >
            <X size={13} />
            <span>Сбросить фильтры</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-end">
        {models.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-zinc-600 font-medium">Модель Changan</label>
            <select
              value={filters.model}
              onChange={(e) => onChange({ ...filters, model: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 text-sm rounded-md px-3.5 py-2.5 outline-none focus:border-orange-500 focus:bg-white transition-colors cursor-pointer"
            >
              <option value="">Все модели</option>
              {models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        )}

        {bodyTypes.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-zinc-600 font-medium">Тип кузова</label>
            <select
              value={filters.bodyType}
              onChange={(e) => onChange({ ...filters, bodyType: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 text-sm rounded-md px-3.5 py-2.5 outline-none focus:border-orange-500 focus:bg-white transition-colors cursor-pointer"
            >
              <option value="">Все кузова</option>
              {bodyTypes.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        )}

        {globalMax > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-zinc-600 font-medium flex items-center justify-between">
              <span>Стоимость до:</span>
              <span className="text-orange-600 font-bold tabular-nums">
                {formatPrice(filters.priceMax || globalMax)}
              </span>
            </label>
            <input
              type="range"
              min={globalMin}
              max={globalMax}
              step={50000}
              value={filters.priceMax || globalMax}
              onChange={(e) => onChange({ ...filters, priceMax: Number(e.target.value) })}
              className="w-full accent-orange-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-400 tabular-nums">
              <span>{formatPrice(globalMin)}</span>
              <span>{formatPrice(globalMax)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
