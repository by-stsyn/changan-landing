import { useEffect, useRef } from "react";
import { X, Car, ShieldCheck } from "lucide-react";
import { Car as CarType } from "../types/car";
import { formatPrice, getCarTitle } from "../utils/format";
import LeadForm from "./LeadForm";

interface BookingModalProps {
  car: CarType | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ car, isOpen, onClose }: BookingModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!isOpen) return null;

  const title = car ? getCarTitle(car) : "автомобиль";
  const price = car ? car.priceWithDiscount || car.price : 0;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-t-xl sm:rounded-lg w-full sm:max-w-md shadow-2xl overflow-hidden animate-slide-up sm:animate-fade-in border border-zinc-200">
        {/* Clean Light-Theme Header */}
        <div className="bg-zinc-50 p-5 text-zinc-900 relative border-b border-zinc-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
            aria-label="Закрыть"
          >
            <X size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 border border-orange-200 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-600">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="text-zinc-900 font-bold text-lg leading-tight">
                Бронирование автомобиля
              </div>
              <div className="text-zinc-500 text-xs mt-0.5">
                Резерв со склада без предоплаты · Фиксация цены
              </div>
            </div>
          </div>
        </div>

        <div className="p-5">
          {car && (
            <div className="bg-zinc-50 border border-zinc-200/90 rounded-md p-3 mb-4 flex items-center gap-3">
              {car.photos[0] && (
                <img
                  src={car.photos[0]}
                  alt={title}
                  className="w-16 h-12 object-cover rounded flex-shrink-0 border border-zinc-200"
                />
              )}
              <div className="min-w-0">
                <div className="font-bold text-zinc-900 text-sm truncate">{title}</div>
                {car.complectation && (
                  <div className="text-orange-600 text-xs font-medium truncate">
                    {car.complectation}
                  </div>
                )}
                {price > 0 && (
                  <>
                    <div className="text-zinc-900 text-sm font-bold tabular-nums mt-0.5">
                      от {formatPrice(price)}
                      <span className="text-orange-500 text-xs font-bold align-super ml-0.5">*</span>
                    </div>
                    <p className="text-[10px] leading-snug text-zinc-400 mt-0.5">
                      *стоимость указана без учета дополнительного оборудования с учетом всех выгод
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="text-zinc-600 text-xs mb-4 leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <span>
              Оставьте контакты — менеджер свяжется с вами в течение 5 минут, закрепит за вами выбранный автомобиль и зафиксирует цену
            </span>
          </div>

          <LeadForm
            formType="booking"
            submitLabel="Забронировать автомобиль"
            carTitle={title}
            carId={car?.id}
            extraFields={
              car
                ? {
                    "Модель": title,
                    ...(car.complectation ? { "Комплектация": car.complectation } : {}),
                    ...(car.modification ? { "Модификация": car.modification } : {}),
                    ...(car.color ? { "Цвет": car.color } : {}),
                    ...(car.year ? { "Год выпуска": String(car.year) } : {}),
                    ...(price > 0 ? { "Цена со скидкой": formatPrice(price) } : {}),
                    ...(car.price > 0 ? { "Базовая цена": formatPrice(car.price) } : {}),
                  }
                : undefined
            }
            onSuccess={() => setTimeout(onClose, 3000)}
          />
        </div>
      </div>
    </div>
  );
}
