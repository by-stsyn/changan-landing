import { useState, useMemo } from "react";
import { RefreshCw, AlertCircle, Car as CarIcon } from "lucide-react";
import { Car, Filters } from "../../types/car";
import { useCars } from "../../hooks/useCars";
import CarCard from "./CarCard";
import FiltersPanel from "./Filters";
import SnowCap from "../SnowCap";
import { useFestive } from "../../context/FestiveContext";

const SKELETON_COUNT = 6;

interface CatalogProps {
  onBook: (car: Car) => void;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-lg border border-zinc-200/90 overflow-hidden">
      <div className="aspect-[4/3] bg-zinc-200 animate-pulse" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-zinc-200 rounded animate-pulse w-3/4" />
        <div className="h-3 bg-zinc-200 rounded animate-pulse w-1/2" />
        <div className="h-3 bg-zinc-200 rounded animate-pulse w-full" />
        <div className="h-8 bg-zinc-200 rounded animate-pulse w-full" />
        <div className="h-10 bg-zinc-100 rounded-md animate-pulse" />
      </div>
    </div>
  );
}

export default function Catalog({ onBook }: CatalogProps) {
  const { enabled: festiveEnabled } = useFestive();
  const { cars, loading, error, total } = useCars();
  const [filters, setFilters] = useState<Filters>({ model: "", priceMin: 0, priceMax: 0, bodyType: "" });
  const [visibleCount, setVisibleCount] = useState(9);

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      if (filters.model && car.model !== filters.model) return false;
      if (filters.bodyType && car.bodyType !== filters.bodyType) return false;
      const price = car.priceWithDiscount || car.price;
      if (filters.priceMax > 0 && price > filters.priceMax) return false;
      return true;
    });
  }, [cars, filters]);

  const visibleCars = filteredCars.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCars.length;

  return (
    <section id="catalog" className="py-14 sm:py-20 bg-zinc-50 border-b border-zinc-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 sm:mb-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2.5">
            <CarIcon className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Склад официального дилера</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-2.5">
            Автомобили Changan{" "}
            <span className="font-semibold text-zinc-900">в наличии</span>
          </h2>
          {!loading && (
            <p className="text-zinc-500 text-sm tabular-nums">
              Доступно к покупке и бронированию:{" "}
              <span className="text-zinc-900 font-semibold">{filteredCars.length}</span>
              {total > 0 && total !== filteredCars.length && (
                <span className="text-zinc-400"> из {total} авто с ЭПТС</span>
              )}
              {total > 0 && total === filteredCars.length && (
                <span className="text-zinc-400"> авто с действующим ЭПТС</span>
              )}
            </p>
          )}
        </div>

        {!loading && cars.length > 0 && (
          <FiltersPanel cars={cars} filters={filters} onChange={setFilters} />
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center bg-white rounded-lg border border-zinc-200/90 p-8">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
              <AlertCircle size={22} className="text-red-500" />
            </div>
            <div className="text-zinc-900 font-semibold">Не удалось загрузить каталог</div>
            <div className="text-zinc-500 text-sm max-w-xs">
              Проверьте соединение с интернетом и попробуйте обновить страницу
            </div>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-orange-500 transition-colors mt-2"
            >
              <RefreshCw size={14} />
              Обновить
            </button>
          </div>
        )}

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 sm:gap-x-6 ${
            festiveEnabled ? "gap-y-10 sm:gap-y-11" : "gap-y-5 sm:gap-y-6"
          }`}
        >
          {loading
            ? Array.from({ length: SKELETON_COUNT }).map((_, i) => <SkeletonCard key={i} />)
            : visibleCars.map((car) => (
                <CarCard key={car.id} car={car} onBook={onBook} />
              ))}
        </div>

        {!loading && filteredCars.length === 0 && !error && (
          <div className="text-center py-16 bg-white rounded-lg border border-zinc-200/90">
            <div className="text-zinc-700 font-semibold text-base mb-1">Автомобили по заданным фильтрам не найдены</div>
            <div className="text-zinc-400 text-sm">Попробуйте сбросить или изменить параметры подбора</div>
          </div>
        )}

        {hasMore && (
          <div className="text-center mt-12">
            <button
              onClick={() => setVisibleCount((c) => c + 6)}
              className="relative bg-white hover:bg-zinc-900 border border-zinc-300 hover:border-zinc-900 text-zinc-900 hover:text-white font-semibold px-8 py-3 rounded-md transition-all duration-150 shadow-xs text-sm tabular-nums whitespace-nowrap"
            >
              <SnowCap variant="button" />
              Показать ещё ({filteredCars.length - visibleCount})
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
