import { useState, FormEvent } from "react";
import {
  Loader2,
  X,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  BadgeCheck,
  Percent,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { formatPrice } from "../utils/format";
import PhoneInput from "./PhoneInput";
import { isPhoneValid } from "../utils/phoneMask";
import { submitApplication } from "../utils/submitLead";
import SnowCap from "./SnowCap";

const BRANDS = [
  "Kia", "Hyundai", "Toyota", "Volkswagen", "BMW", "Mercedes",
  "Audi", "Renault", "Nissan", "Ford", "Mitsubishi", "Mazda",
  "Honda", "Skoda", "Chery", "Haval", "Geely", "Лада", "Другой"
];

const YEARS = Array.from({ length: 20 }, (_, i) => String(2025 - i));

const STEPS = [
  {
    num: "01",
    title: "Параметры автомобиля",
    desc: "Укажите марку, год и пробег в форме на сайте.",
  },
  {
    num: "02",
    title: "Расчёт за 30 минут",
    desc: "Менеджер согласует предварительную стоимость онлайн или по телефону.",
  },
  {
    num: "03",
    title: "Осмотр в дилерском центре",
    desc: "Бесплатная диагностика на подъёмнике и фиксация финальной цены.",
  },
  {
    num: "04",
    title: "Зачёт и выдача нового Changan",
    desc: "Стоимость старого авто вычитается из цены покупки. Уезжаете в тот же день.",
  },
];

export default function TradeIn() {
  const [brand, setBrand] = useState("");
  const [year, setYear] = useState("");
  const [mileage, setMileage] = useState(65000);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const [isStepsModalOpen, setIsStepsModalOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const phoneReady = isPhoneValid(phone);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!phoneReady || !consent) return;

    const carTitle = `Трейд-ин: ${brand || "авто"} ${year || "год не указан"}, пробег ${formatPrice(mileage).replace("₽", "км")}`;

    setIsSubmitting(true);
    setIsError(false);

    try {
      const ok = await submitApplication({
        name,
        phone,
        formType: "Оценка Трейд-ин",
        subject: "🔔 Changan Купчино | Заявка на оценку Trade-in",
        calltouchSubject: "Changan Купчино | Оценка Trade-in",
        calltouchComment: `Форма: Trade-in | ${carTitle}`,
        calltouchTags: "changan_kupchino,tradein",
        carTitle,
        extraFields: {
          "Марка авто (сдаваемая)": brand || "Не указана",
          "Год выпуска": year || "Не указан",
          "Пробег": `${mileage.toLocaleString("ru-RU")} км`,
        },
      });

      if (ok) {
        setIsSuccess(true);
      } else {
        setIsError(true);
      }
    } catch {
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="relative py-14 sm:py-20 bg-zinc-50 text-zinc-900 border-b border-zinc-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2.5">
                <RefreshCw className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Программа Trade-in Changan</span>
                <span className="text-zinc-300" aria-hidden="true">·</span>
                <span className="text-zinc-500 normal-case font-medium">Гарантия честной оценки</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-3">
                Обмен вашего авто на новый{" "}
                <span className="font-semibold text-zinc-900">Changan</span>
              </h2>

              <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
                Сдайте текущий автомобиль в зачёт стоимости. Гарантируем справедливую оценку
                по реальному рынку, прямую субсидию до 300 000 ₽ и выдачу нового Changan день в день.
              </p>
            </div>

            {/* 3 Benefits */}
            <div className="space-y-3 pt-1">
              <div className="flex items-start sm:items-center gap-3 bg-white border border-zinc-200/90 rounded-lg px-4 py-3.5 shadow-2xs">
                <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200/80 flex items-center justify-center shrink-0 text-orange-600">
                  <BadgeCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900">Гарантируем справедливую оценку</div>
                  <div className="text-xs text-zinc-500">Открытый расчёт по реальному состоянию, без скрытых вычетов</div>
                </div>
              </div>

              <div className="flex items-start sm:items-center gap-3 bg-white border border-zinc-200/90 rounded-lg px-4 py-3.5 shadow-2xs">
                <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200/80 flex items-center justify-center shrink-0 text-orange-600">
                  <Percent className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900">Субсидия до 300 000 ₽</div>
                  <div className="text-xs text-zinc-500">Прямая заводская скидка на покупку нового Changan</div>
                </div>
              </div>

              <div className="flex items-start sm:items-center gap-3 bg-white border border-zinc-200/90 rounded-lg px-4 py-3.5 shadow-2xs">
                <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200/80 flex items-center justify-center shrink-0 text-orange-600">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900">Оценка за 30 минут</div>
                  <div className="text-xs text-zinc-500">Предварительный расчёт онлайн без визита в салон</div>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsStepsModalOpen(true)}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-700 hover:text-zinc-900 bg-white hover:bg-zinc-100 border border-zinc-200/90 px-4 py-2.5 rounded-md transition-all duration-150 shadow-2xs group"
              >
                <HelpCircle className="w-4 h-4 text-orange-600" />
                <span>Как проходит оценка и обмен?</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column: Express Valuation Form (Light Theme) */}
          <div className="lg:col-span-6">
            <div className="relative bg-white rounded-lg p-5 sm:p-7 border border-zinc-200/90 shadow-sm">
              <SnowCap variant="card" />
              <div className="mb-4">
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight">
                  Экспресс-оценка стоимости
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Узнайте сумму зачёта и размер субсидии на новый Changan
                </p>
              </div>

              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-base text-zinc-900">
                    Заявка принята
                  </div>
                  <p className="text-zinc-500 text-xs max-w-xs leading-relaxed">
                    Специалист свяжется с вами в течение 15–30 минут
                    и назовёт предварительную стоимость автомобиля.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="mt-1 text-xs text-zinc-500 hover:text-zinc-900 underline underline-offset-4"
                  >
                    Оценить другой авто
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Марка авто
                      </label>
                      <select
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 rounded-md px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors cursor-pointer"
                      >
                        <option value="">Выберите марку</option>
                        {BRANDS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Год выпуска
                      </label>
                      <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 rounded-md px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors cursor-pointer"
                      >
                        <option value="">Выберите год</option>
                        {YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Mileage Slider */}
                  <div className="bg-zinc-50 rounded-md p-3 border border-zinc-200/80">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-zinc-600 text-[11px] font-medium">Пробег автомобиля:</span>
                      <span className="font-mono font-bold text-orange-600 text-xs tabular-nums">
                        {mileage.toLocaleString("ru-RU")} км
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={300000}
                      step={5000}
                      value={mileage}
                      onChange={(e) => setMileage(Number(e.target.value))}
                      className="w-full accent-orange-600 cursor-pointer"
                    />
                  </div>

                  {/* Contact Inputs */}
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      placeholder="Ваше имя"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
                    />
                    <PhoneInput
                      value={phone}
                      onChange={setPhone}
                      required
                      className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
                    />
                  </div>

                  {/* Consent */}
                  <label className="flex items-start gap-2 cursor-pointer select-none pt-0.5">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        consent
                          ? "bg-orange-600 border-orange-600 text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {consent && (
                        <svg width="8" height="6" viewBox="0 0 10 8" fill="none">
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="white"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <span className="text-[11px] leading-snug text-zinc-500">
                      Согласен на{" "}
                      <a
                        href="/privacy-policy.pdf"
                        className="underline text-zinc-700 hover:text-orange-600 transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.dispatchEvent(new CustomEvent("open-privacy-modal"));
                        }}
                      >
                        обработку персональных данных
                      </a>{" "}
                      ГК «Прагматика»
                    </span>
                  </label>

                  {isError && (
                    <div className="text-red-500 text-xs text-center">
                      Ошибка отправки. Попробуйте позвонить нам напрямую.
                    </div>
                  )}

                  {/* CTA Button */}
                  <div className="relative">
                    <SnowCap variant="button" />
                    <button
                      type="submit"
                      disabled={isSubmitting || !phoneReady || !consent}
                      className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-md transition-all duration-150 shadow-sm flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wide group"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Расчёт стоимости...</span>
                        </>
                      ) : (
                        <>
                          <span>Рассчитать выгоду по Trade-in</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-[11px] text-zinc-500 text-center flex items-center justify-center gap-1.5 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span>Гарантируем справедливую оценку по договору дилера</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: "Как проходит оценка" (Light Theme) */}
      {isStepsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsStepsModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-lg p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsStepsModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-700 p-1 rounded-md hover:bg-zinc-100 transition-colors"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                <RefreshCw className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                Как проходит оценка и обмен
              </h3>
            </div>

            <p className="text-xs text-zinc-500 mb-6">
              Прозрачный процесс зачёта стоимости за 4 простых шага:
            </p>

            <div className="space-y-4 mb-6">
              {STEPS.map((step) => (
                <div key={step.num} className="flex items-start gap-3.5">
                  <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded shrink-0 mt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-zinc-900 mb-0.5">
                      {step.title}
                    </div>
                    <div className="text-xs text-zinc-600 leading-relaxed">
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-md p-3 flex items-center justify-between text-xs text-zinc-700 mb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Гарантируем справедливую оценку по договору</span>
              </div>
              <span className="text-zinc-500 font-medium">0 ₽ за диагностику</span>
            </div>

            <button
              type="button"
              onClick={() => setIsStepsModalOpen(false)}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold py-2.5 rounded-md text-xs sm:text-sm transition-colors"
            >
              Понятно, перейти к расчёту
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
