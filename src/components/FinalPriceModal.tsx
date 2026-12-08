import { useEffect, useRef } from "react";
import { X, Tag, Snowflake, ShieldCheck } from "lucide-react";
import LeadForm from "./LeadForm";

interface FinalPriceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FinalPriceModal({ isOpen, onClose }: FinalPriceModalProps) {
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

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-t-xl sm:rounded-lg w-full sm:max-w-md shadow-2xl overflow-hidden animate-slide-up sm:animate-fade-in max-h-[92vh] flex flex-col border border-zinc-200">
        {/* Clean Light-Theme Header */}
        <div className="bg-zinc-50 p-5 text-zinc-900 relative border-b border-zinc-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
            aria-label="Закрыть"
          >
            <X size={16} />
          </button>

          <div className="flex items-center gap-3 pr-10">
            <div className="w-10 h-10 bg-orange-50 border border-orange-200 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-600">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-zinc-900 font-bold text-lg leading-tight">
                Фиксация финальной цены
              </h3>
              <p className="text-zinc-500 text-xs mt-0.5">
                До изменения утильсбора · расчёт за 5 минут
              </p>
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="p-5 overflow-y-auto">
          <div className="space-y-2 mb-4 bg-zinc-50 border border-zinc-200/90 rounded-md p-3">
            <div className="flex items-start gap-2.5 text-xs text-zinc-800">
              <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <span>
                <strong>Выгода до 1 240 000 ₽ до конца года:</strong> фиксируем стоимость авто с ЭПТС до индексации утильсбора и перебиваем расчёт другого дилера
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-zinc-800">
              <Snowflake className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <span>
                <strong>Сезонная программа:</strong> комплект зимней резины в подарок при бронировании
              </span>
            </div>
          </div>

          <p className="text-zinc-600 text-xs mb-4 leading-relaxed">
            Укажите телефон — специалист отдела продаж рассчитает персональную стоимость автомобиля с максимальной выгодой до конца года:
          </p>

          <LeadForm
            formType="hero_final_price"
            submitLabel="Зафиксировать цену до конца года"
            extraFields={{
              "Предложение": "Фиксация цены до конца года и изменения утильсбора (выгода до 1 240 000 ₽) + зимняя резина",
            }}
            onSuccess={() => setTimeout(onClose, 3000)}
          />
        </div>
      </div>
    </div>
  );
}
