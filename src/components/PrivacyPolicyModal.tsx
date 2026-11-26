import { useEffect } from "react";
import { X, Download, ShieldCheck, Check } from "lucide-react";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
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
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-zinc-200 z-10">
        {/* Header matching FinalPriceModal & BookingModal */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b-2 border-orange-500 bg-gradient-to-r from-zinc-950 via-[#131822] to-zinc-950 text-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/15 border border-orange-500/40 text-orange-500 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Политика конфиденциальности
              </h2>
              <p className="text-xs text-zinc-400">
                Чанган Центр Прагматика Купчино (ФЗ №152-ФЗ «О персональных данных»)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/privacy-policy.pdf"
              download
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-2 rounded-md transition-colors"
            >
              <Download size={14} />
              <span>Скачать PDF</span>
            </a>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-md bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Закрыть"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 text-zinc-800 text-sm leading-relaxed space-y-5">
          <div className="p-4 bg-zinc-50 border border-zinc-200/90 rounded-md text-zinc-800 text-xs sm:text-sm">
            <div className="font-bold mb-1 flex items-center gap-1.5 text-zinc-900">
              <Check size={15} className="text-orange-600" />
              Официальное согласие на обработку персональных данных
            </div>
            Настоящая Политика определяет порядок обработки и защиты персональных данных клиентов официального дилерского центра{" "}
            <strong>Чанган Центр Прагматика Купчино</strong> в соответствии с требованиями Федерального закона РФ № 152-ФЗ «О персональных данных».
          </div>

          <section>
            <h3 className="font-bold text-sm sm:text-base text-zinc-900 mb-1.5">1. Общие положения</h3>
            <p className="text-zinc-600 text-xs sm:text-sm mb-2">
              1.1. Настоящая Политика действует в отношении всей информации, которую дилерский центр{" "}
              <strong>«Прагматика Купчино»</strong> (г. Санкт-Петербург, ул. Малая Балканская, д. 57) может получить о Пользователе во время использования им официального сайта.
            </p>
            <p className="text-zinc-600 text-xs sm:text-sm">
              1.2. Отправляя заявку на сайте (обратный звонок, бронирование автомобиля, расчёт кредита, оценка по программе трейд-ин), Пользователь подтверждает своё согласие на обработку персональных данных.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-sm sm:text-base text-zinc-900 mb-1.5">2. Состав обрабатываемых данных</h3>
            <p className="text-zinc-600 text-xs sm:text-sm mb-2">
              Оператор обрабатывает следующие персональные данные:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-600 text-xs sm:text-sm pl-2">
              <li>Имя и контактный номер телефона;</li>
              <li>Параметры интересующего или сдаваемого автомобиля (марка, модель, комплектация, год выпуска, пробег);</li>
              <li>Технические данные посещения (cookie-файлы, параметры сессии для корректной работы сервисов).</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-sm sm:text-base text-zinc-900 mb-1.5">3. Цели сбора и обработки данных</h3>
            <p className="text-zinc-600 text-xs sm:text-sm mb-2">
              Персональные данные используются исключительно для:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-600 text-xs sm:text-sm pl-2">
              <li>Консультации по наличию, ценам и комплектациям автомобилей Changan;</li>
              <li>Бронирования автомобилей со склада дилера с максимальной выгодой;</li>
              <li>Расчёта предварительных условий кредитования и оценки авто по Trade-in;</li>
              <li>Обратной связи менеджера отдела продаж с клиентом.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-sm sm:text-base text-zinc-900 mb-1.5">4. Безопасность и конфиденциальность</h3>
            <p className="text-zinc-600 text-xs sm:text-sm">
              Дилерский центр обеспечивает полную конфиденциальность переданных данных и применяет современные организационные и технические меры для защиты информации от неправомерного доступа. Данные не передаются третьим лицам без согласия субъекта.
            </p>
          </section>
        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex-shrink-0">
          <a
            href="/privacy-policy.pdf"
            download
            className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1.5"
          >
            <Download size={14} />
            Скачать официальный документ (PDF)
          </a>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 text-white font-semibold text-sm rounded-md transition-colors shadow-sm cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
