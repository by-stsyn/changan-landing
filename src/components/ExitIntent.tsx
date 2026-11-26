import { useEffect, useRef, useState } from "react";
import { X, Percent, ShieldCheck } from "lucide-react";
import LeadForm from "./LeadForm";

export default function ExitIntent() {
  const [isOpen, setIsOpen] = useState(false);
  const triggered = useRef(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("exit_intent_dismissed");
    if (dismissed) return;

    const timer = setTimeout(() => {
      function handleMouseLeave(e: MouseEvent) {
        if (e.clientY <= 0 && !triggered.current) {
          triggered.current = true;
          setIsOpen(true);
        }
      }
      document.addEventListener("mouseleave", handleMouseLeave);

      return () => document.removeEventListener("mouseleave", handleMouseLeave);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    sessionStorage.setItem("exit_intent_dismissed", "1");
    document.body.style.overflow = "";
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
      <div className="relative bg-white rounded-lg w-full max-w-md shadow-2xl overflow-hidden border border-zinc-200 animate-fade-in">
        <div className="bg-zinc-50 p-5 text-zinc-900 relative border-b border-zinc-200">
          <button
            onClick={close}
            className="absolute top-4 right-4 w-8 h-8 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
            aria-label="Закрыть"
          >
            <X size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 border border-orange-200 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-600">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <div className="text-zinc-900 font-bold text-lg leading-tight">
                Персональный бонус руководителя
              </div>
              <div className="text-zinc-500 text-xs mt-0.5">
                Специальная квота официального дилера Changan
              </div>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="bg-zinc-50 border border-zinc-200/90 rounded-md p-3.5 mb-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-500 font-medium">Дополнительная привилегия:</div>
              <div className="text-zinc-900 font-bold text-xl tabular-nums mt-0.5">−100 000 ₽ к цене</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-600">
              <ShieldCheck className="w-4 h-4" />
              <span>Квота салона</span>
            </div>
          </div>
          <LeadForm
            formType="exit_intent"
            submitLabel="Зафиксировать выгоду −100 000 ₽"
            extraFields={{
              "Привилегия": "Персональный бонус руководителя −100 000 ₽ к цене (Квота салона)",
            }}
            onSuccess={() => setTimeout(close, 2500)}
          />
        </div>
      </div>
    </div>
  );
}
