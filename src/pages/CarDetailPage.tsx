import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Clock,
  Tag,
  Loader2,
  Gauge,
  Zap,
  Settings2,
  Compass,
  Car as CarIcon,
  Palette,
  Fuel,
  Calendar,
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  Check,
  Snowflake,
  Percent,
  RefreshCw,
  Award,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  SlidersHorizontal,
  Sparkles,
  Layers,
  Navigation,
  Maximize2,
} from "lucide-react";
import { Car, EquipmentGroup } from "../types/car";
import { formatPrice, formatDrive, getCarTitle } from "../utils/format";
import Footer from "../components/Footer";
import HeaderGarland from "../components/HeaderGarland";
import { YandexMapEmbed } from "../components/FinalCTA";
import PhoneInput from "../components/PhoneInput";
import RollingNumber from "../components/RollingNumber";
import PhotoLightbox from "../components/PhotoLightbox";
import { isPhoneValid } from "../utils/phoneMask";
import { submitApplication } from "../utils/submitLead";

const MIN_PRICE = 1500000;
const MAX_PRICE = 7000000;
const CREDIT_TERMS = [12, 24, 36, 48, 60, 72, 84];
const CREDIT_RATE = 0.0001;

const getNumber = (val: unknown): number => {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const obj = typeof val === "object" ? (val as Record<string, unknown>) : null;
  const str = obj && obj._ ? String(obj._) : String(val);
  const cleaned = str.replace(/\D/g, "");
  return Number(cleaned) || 0;
};

interface CarDetailPageProps {
  car: Car;
  allCars?: Car[];
}

interface DiscountState {
  tradein: boolean;
  credit: boolean;
  insurance: boolean;
}

const DEFAULT_EQUIPMENT_GROUPS: EquipmentGroup[] = [
  {
    name: "Активная безопасность и ассистенты",
    items: [
      "Антиблокировочная система тормозов (ABS) с системой распределения тормозных усилий (EBD)",
      "Электронная система курсовой устойчивости (ESP / ESC)",
      "Антипробуксовочная система (TCS) и ассистент старта на подъёме (HHC)",
      "Система контроля слепых зон (BSW) и помощи при спуске (HDC)",
      "Система мониторинга давления в шинах (TPMS)",
      "Фронтальные и боковые подушки безопасности, крепления ISOFIX",
    ],
  },
  {
    name: "Зимний пакет и климат-контроль",
    items: [
      "Подогрев передних и задних сидений",
      "Электрообогрев рулевого колеса по всему ободу",
      "Боковые зеркала с электроприводом, обогревом и электроскладыванием",
      "Автоматический климат-контроль с системой фильтрации воздуха PM2.5",
      "Обогрев форсунок стеклоомывателя и зоны покоя стеклоочистителей",
    ],
  },
  {
    name: "Комфорт и салон",
    items: [
      "Отделка сидений перфорированной экокожей премиум-класса",
      "Бесключевой доступ Smart Key и запуск двигателя кнопкой Start/Stop",
      "Дистанционный запуск двигателя со штатного ключа",
      "Электрорегулировка сиденья водителя и переднего пассажира",
      "Панорамная крыша / люк с электроприводом и солнцезащитной шторкой",
      "Многофункциональное кожаное рулевое колесо с управлением круиз-контролем",
    ],
  },
  {
    name: "Мультимедиа, свет и экстерьер",
    items: [
      "Светодиодная (Full LED) головная оптика и дневные ходовые огни",
      "Цифровая приборная панель высокого разрешения и сенсорный дисплей мультимедиа",
      "Камера кругового обзора 360° с функцией видеорегистратора и задние парктроники",
      "Поддержка Apple CarPlay / Android Auto, Bluetooth, разъёмы USB Type-A / Type-C",
      "Датчики света и дождя, легкосплавные колёсные диски",
    ],
  },
];

function buildEnrichedEquipment(car: Car): EquipmentGroup[] {
  const xmlGroups = car.equipmentGroups || [];
  if (xmlGroups.length === 0) {
    return DEFAULT_EQUIPMENT_GROUPS;
  }

  // Merge XML groups with standard Changan Russian package items so every group is informative
  const merged: EquipmentGroup[] = xmlGroups.map((g) => ({
    name: g.name,
    items: Array.from(new Set(g.items)),
  }));

  // Ensure standard Changan warranty & Russian winter adaptation group is also visible
  const hasWinterGroup = merged.some((g) =>
    g.name.toLowerCase().includes("обогрев") || g.name.toLowerCase().includes("климат")
  );
  if (!hasWinterGroup) {
    merged.push(DEFAULT_EQUIPMENT_GROUPS[1]);
  }

  return merged;
}

function ConsentCheckbox({
  consent,
  setConsent,
}: {
  consent: boolean;
  setConsent: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
      <input
        type="checkbox"
        checked={consent}
        onChange={(e) => setConsent(e.target.checked)}
        className="sr-only"
      />
      <div
        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors duration-150 cursor-pointer ${
          consent
            ? "bg-orange-600 border-orange-600 text-white"
            : "border-zinc-300 bg-white"
        }`}
      >
        {consent && <Check size={11} strokeWidth={3} />}
      </div>
      <span className="text-[11px] leading-snug text-zinc-500">
        Я даю согласие группе компаний «Прагматика» на{" "}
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
        </a>
      </span>
    </label>
  );
}

function InteractiveGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const list = Array.isArray(photos) && photos.length > 0 ? photos : ["/main.jpg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveIndex(0);
    setFailedUrls({});
  }, [photos]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? list.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === list.length - 1 ? 0 : prev + 1));
  };

  const rawUrl = list[activeIndex] || "/main.jpg";
  const activeUrl = failedUrls[rawUrl] ? "/main.jpg" : rawUrl;
  const markFailed = (url: string) =>
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));

  return (
    <>
      <div className="w-full max-w-full bg-white rounded-lg border border-zinc-200/90 overflow-hidden shadow-xs">
        {/* Main Image Stage: 4:3 with full uncropped photo over subtle ambient backdrop */}
        <div
          onClick={() => setLightboxOpen(true)}
          className="relative w-full aspect-[4/3] bg-zinc-100 overflow-hidden group cursor-zoom-in"
        >
          <img
            src={activeUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => markFailed(rawUrl)}
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none select-none"
          />

          <img
            src={activeUrl}
            alt={`${alt} — фото ${activeIndex + 1}`}
            className="absolute inset-0 z-[1] w-full h-full object-contain transition-all duration-300"
            referrerPolicy="no-referrer"
            onError={() => markFailed(rawUrl)}
          />

          {/* Top badges on gallery */}
          <div className="absolute top-3 left-3 right-3 z-[2] flex items-center justify-between gap-2 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-zinc-900 border border-zinc-200/90 text-xs font-semibold px-3 py-1.5 rounded-md shadow-xs">
              <ShieldCheck size={14} className="text-orange-600 shrink-0" />
              <span>В наличии с ЭПТС</span>
            </div>
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Открыть фото на весь экран"
                className="inline-flex items-center gap-1.5 bg-white/95 hover:bg-white text-zinc-900 border border-zinc-200/90 text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-xs transition-colors cursor-pointer"
              >
                <Maximize2 size={13} className="text-orange-600" />
                <span className="hidden sm:inline">Увеличить</span>
              </button>
              <div className="bg-zinc-900/80 backdrop-blur-md text-white text-xs font-mono font-semibold px-2.5 py-1.5 rounded-md tabular-nums">
                {activeIndex + 1} / {list.length}
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          {list.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Предыдущее фото"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-[2] w-10 h-10 bg-white/90 hover:bg-white text-zinc-900 border border-zinc-200 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Следующее фото"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-[2] w-10 h-10 bg-white/90 hover:bg-white text-zinc-900 border border-zinc-200 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {list.length > 1 && (
          <div className="w-full max-w-full p-3 bg-zinc-50/80 border-t border-zinc-200/80 overflow-hidden">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin max-w-full">
              {list.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Показать фото ${idx + 1}`}
                  className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-md overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer bg-zinc-200/70 ${
                    idx === activeIndex
                      ? "border-orange-600 ring-2 ring-orange-500/20 opacity-100"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={failedUrls[url] ? "/main.jpg" : url}
                    alt={`${alt} миниатюра ${idx + 1}`}
                    className="w-full h-full object-contain"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(url)}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <PhotoLightbox
        photos={list}
        initialIndex={activeIndex}
        isOpen={lightboxOpen}
        alt={alt}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setActiveIndex}
      />
    </>
  );
}

function CreditBlock({ carPrice, carTitle }: { carPrice: number; carTitle: string }) {
  const [price, setPrice] = useState(Math.min(Math.max(carPrice, MIN_PRICE), MAX_PRICE));
  const [initialPaymentPct, setInitialPaymentPct] = useState(20);
  const [term, setTerm] = useState(60);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const phoneReady = isPhoneValid(phone);

  useEffect(() => {
    setPrice(Math.min(Math.max(carPrice, MIN_PRICE), MAX_PRICE));
  }, [carPrice]);

  const result = useMemo(() => {
    const initialPayment = Math.round(price * (initialPaymentPct / 100));
    const loanAmount = Math.max(price - initialPayment, 0);
    const monthlyRate = CREDIT_RATE / 12;
    const monthlyPayment =
      loanAmount > 0
        ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, term))) /
          (Math.pow(1 + monthlyRate, term) - 1)
        : 0;
    return { initialPayment, loanAmount, monthlyPayment: Math.round(monthlyPayment) };
  }, [price, initialPaymentPct, term]);

  async function handleCreditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!phoneReady || !consent) return;
    setIsSubmitting(true);
    try {
      const ok = await submitApplication({
        name,
        phone,
        formType: "Расчёт кредита (страница авто)",
        subject: `🔔 Changan Купчино | Кредит на ${carTitle}`,
        calltouchSubject: "Changan Купчино | Кредит со страницы авто",
        calltouchComment: `Авто: ${carTitle} | Взнос: ${initialPaymentPct}% | Срок: ${term} мес | Платёж: ${formatPrice(result.monthlyPayment)}/мес`,
        calltouchTags: "changan_kupchino,credit_detail",
        carTitle: `${carTitle} (платёж ${formatPrice(result.monthlyPayment)}/мес)`,
        extraFields: {
          "Интересующий автомобиль": carTitle,
          "Стоимость авто в расчёте": formatPrice(price),
          "Первоначальный взнос": `${formatPrice(result.initialPayment)} (${initialPaymentPct}%)`,
          "Срок кредита": `${term} мес.`,
          "Сумма кредита": formatPrice(result.loanAmount),
          "Ежемесячный платёж": `${formatPrice(result.monthlyPayment)} / мес.`,
          "Процентная ставка": `от ${(CREDIT_RATE * 100).toFixed(2)}%`,
        },
      });
      if (ok) setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div id="car-credit-calculator" className="scroll-mt-24 bg-white text-zinc-900 rounded-lg border border-zinc-200/90 p-5 sm:p-7 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1.5">
        <Percent className="w-4 h-4 text-orange-600 shrink-0" />
        <span>Финансовая программа Changan Finance</span>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight mb-1">
        Расчёт кредита от 0,01% на {carTitle}
      </h2>
      <p className="text-xs sm:text-sm text-zinc-500 mb-6">
        Подберите комфортный первый взнос и срок — одобрение по двум документам за 15 минут
      </p>

      <div className="space-y-6">
        {/* Top Row: Two Sliders Side by Side */}
        <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="bg-zinc-50/70 border border-zinc-200/80 rounded-lg p-4">
            <label className="flex items-center justify-between gap-2 text-xs sm:text-sm text-zinc-700 mb-2.5 font-medium">
              <span className="whitespace-nowrap">Стоимость авто:</span>
              <span className="text-orange-600 font-bold tabular-nums whitespace-nowrap">
                <RollingNumber value={price} />
              </span>
            </label>
            <input
              type="range"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={50000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-400 mt-1.5 tabular-nums">
              <span>{formatPrice(MIN_PRICE)}</span>
              <span>{formatPrice(MAX_PRICE)}</span>
            </div>
          </div>

          <div className="bg-zinc-50/70 border border-zinc-200/80 rounded-lg p-4">
            <label className="flex items-center justify-between gap-2 text-xs sm:text-sm text-zinc-700 mb-2.5 font-medium">
              <span className="whitespace-nowrap">Первый взнос ({initialPaymentPct}%):</span>
              <span className="text-zinc-900 font-bold tabular-nums whitespace-nowrap">
                <RollingNumber value={result.initialPayment} />
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={initialPaymentPct}
              onChange={(e) => setInitialPaymentPct(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-400 mt-1.5 tabular-nums">
              <span>0% (без взноса)</span>
              <span>80%</span>
            </div>
          </div>
        </div>

        {/* Full-Width Term Selector */}
        <div>
          <label className="block text-xs sm:text-sm text-zinc-700 mb-2.5 font-medium">
            Срок кредитования (месяцев)
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {CREDIT_TERMS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerm(t)}
                className={`py-2.5 px-2 rounded-md text-xs sm:text-sm font-semibold tabular-nums transition-colors duration-150 border whitespace-nowrap cursor-pointer ${
                  term === t
                    ? "bg-zinc-950 border-zinc-950 text-white shadow-2xs"
                    : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
              >
                {t} мес
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Summary & Application Card */}
        <div className="bg-zinc-50 border border-zinc-200/90 rounded-lg p-5 sm:p-6">
          <div className="grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 space-y-3 md:border-r md:border-zinc-200/80 md:pr-6">
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                <span>Ориентировочный платёж</span>
                <span className="text-orange-600 font-semibold tabular-nums whitespace-nowrap">
                  Ставка от {(CREDIT_RATE * 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-bold text-zinc-900 tabular-nums tracking-tight">
                  <RollingNumber value={result.monthlyPayment} />
                </span>
                <span className="text-xs sm:text-sm font-normal text-zinc-500 whitespace-nowrap">/ мес.</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200/80 text-xs">
                <div>
                  <div className="text-zinc-500">Сумма кредита</div>
                  <div className="font-bold text-zinc-900 tabular-nums mt-0.5">
                    <RollingNumber value={result.loanAmount} />
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">Первый взнос ({initialPaymentPct}%)</div>
                  <div className="font-bold text-zinc-900 tabular-nums mt-0.5">
                    <RollingNumber value={result.initialPayment} />
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-6">
              {isSuccess ? (
                <div className="flex flex-col items-center py-4 gap-2 text-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-zinc-900 text-sm">Расчёт зафиксирован</div>
                  <div className="text-zinc-500 text-xs">Специалист кредитного отдела свяжется с вами</div>
                </div>
              ) : (
                <form onSubmit={handleCreditSubmit} className="space-y-2.5">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Ваше имя"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white border border-zinc-200 text-zinc-900 placeholder-zinc-400 rounded-md px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500"
                    />
                    <PhoneInput
                      value={phone}
                      onChange={setPhone}
                      required
                      className="w-full bg-white border border-zinc-200 text-zinc-900 placeholder-zinc-400 rounded-md px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-orange-500"
                    />
                  </div>
                  <ConsentCheckbox consent={consent} setConsent={setConsent} />
                  <button
                    type="submit"
                    disabled={isSubmitting || !phoneReady || !consent}
                    className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white font-semibold py-2.5 px-4 rounded-md text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : "Получить одобрение онлайн"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TradeInBlock({ carTitle }: { carTitle: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [userCar, setUserCar] = useState("");
  const [consent, setConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const phoneReady = isPhoneValid(phone);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent || !phoneReady) return;

    setIsSubmitting(true);
    setIsError(false);

    try {
      const ok = await submitApplication({
        name,
        phone,
        formType: "Трейд-ин (со страницы авто)",
        subject: `🔔 Changan Купчино | Trade-in по авто ${carTitle}`,
        calltouchSubject: "Changan Купчино | Trade-in заявка",
        calltouchComment: `Авто: ${carTitle} | Сдаваемый авто: ${userCar || "Не указан"}`,
        calltouchTags: "changan_kupchino,tradein_detail",
        carTitle,
        extraFields: {
          "Интересующий автомобиль": carTitle,
          "Марка и год авто клиента (Trade-in)": userCar || "Не указан",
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
    <div className="bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-6 shadow-xs">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-orange-50 border border-orange-200/80 rounded-md flex items-center justify-center text-orange-600 shrink-0">
          <RefreshCw className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-zinc-900 text-base leading-tight">Обмен по Trade-in</div>
          <div className="text-zinc-500 text-xs mt-0.5">Оценка вашего авто за 15 минут + бонус до 300 000 ₽</div>
        </div>
      </div>
      {isSuccess ? (
        <div className="flex flex-col items-center py-6 gap-2 text-center">
          <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="font-bold text-zinc-900 text-sm">Заявка принята</div>
          <div className="text-zinc-500 text-xs">Менеджер свяжется с вами в течение 5 минут</div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Марка и год вашего авто (необязательно)"
            value={userCar}
            onChange={(e) => setUserCar(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
          />
          <input
            type="text"
            placeholder="Ваше имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
          />
          <PhoneInput
            value={phone}
            onChange={setPhone}
            required
            className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
          />
          <ConsentCheckbox consent={consent} setConsent={setConsent} />
          {isError && <div className="text-red-500 text-xs">Ошибка отправки. Попробуйте ещё раз.</div>}
          <button
            type="submit"
            disabled={isSubmitting || !phoneReady || !consent}
            className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-md transition-colors duration-150 flex items-center justify-center gap-2 text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Отправка...</span>
              </>
            ) : (
              "Рассчитать оценку Trade-in"
            )}
          </button>
        </form>
      )}
    </div>
  );
}

function BookingBlock({ car, finalPrice }: { car: Car; finalPrice: number }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const title = getCarTitle(car);
  const phoneReady = isPhoneValid(phone);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent || !phoneReady) return;

    setIsSubmitting(true);
    setIsError(false);

    try {
      const ok = await submitApplication({
        name,
        phone,
        formType: "Бронирование автомобиля (детальная страница)",
        subject: `🔔 Changan Купчино | Бронирование авто ${title}`,
        calltouchSubject: "Changan Купчино | Бронирование авто",
        calltouchComment: `Авто: ${title} | VIN: ${car.vin || car.id} | Цена: ${formatPrice(finalPrice)}`,
        calltouchTags: ["changan_kupchino", "booking_detail", car.id].filter(Boolean).join(","),
        carTitle: title,
        carId: car.vin || car.id || "Не указан",
        extraFields: {
          "Модель": title,
          ...(car.complectation ? { "Комплектация": car.complectation } : {}),
          ...(car.modification ? { "Модификация": car.modification } : {}),
          ...(car.color ? { "Цвет": car.color } : {}),
          ...(car.year ? { "Год выпуска": String(car.year) } : {}),
          ...(car.transmission ? { "КПП": car.transmission } : {}),
          ...(car.drive ? { "Привод": car.drive } : {}),
          "Финальная цена": formatPrice(finalPrice),
          ...(car.price ? { "Базовая цена": formatPrice(car.price) } : {}),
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
    <div className="bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-6 text-zinc-900 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-orange-50 border border-orange-200 rounded-md flex items-center justify-center text-orange-600 shrink-0">
          <CarIcon className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-base leading-tight text-zinc-900">Забронировать этот автомобиль</div>
          <div className="text-zinc-500 text-xs mt-0.5">Без предоплаты · Фиксация автомобиля и цены</div>
        </div>
      </div>

      {isSuccess ? (
        <div className="flex flex-col items-center py-5 gap-2 text-center">
          <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="font-bold text-zinc-900 text-sm">Бронь принята</div>
          <div className="text-zinc-500 text-xs">Менеджер свяжется с вами в течение 5 минут</div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Ваше имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
          />
          <PhoneInput
            value={phone}
            onChange={setPhone}
            required
            className="w-full bg-zinc-50 border border-zinc-200/90 text-zinc-900 placeholder-zinc-400 rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white transition-colors"
          />
          <ConsentCheckbox consent={consent} setConsent={setConsent} />
          {isError && <div className="text-red-500 text-xs">Ошибка отправки. Попробуйте ещё раз.</div>}
          <button
            type="submit"
            disabled={isSubmitting || !phoneReady || !consent}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-all duration-150 shadow-sm flex items-center justify-center gap-2 text-sm group"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Отправка...</span>
              </>
            ) : (
              <>
                <span>Забронировать онлайн</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function CarDetailPage({ car, allCars = [] }: CarDetailPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [car?.vin, car?.id]);

  const [discounts, setDiscounts] = useState<DiscountState>({
    tradein: true,
    credit: true,
    insurance: true,
  });
  const [activeEquipTab, setActiveEquipTab] = useState<string>("all");

  const title = getCarTitle(car);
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

  const monthlyFrom = useMemo(() => {
    const loan = Math.max((finalPrice || bPrice) * 0.5, 0);
    const r = CREDIT_RATE / 12;
    const n = 84;
    return Math.round((loan * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1));
  }, [finalPrice, bPrice]);

  function toggle(key: keyof DiscountState) {
    setDiscounts((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const equipmentGroups = useMemo(() => buildEnrichedEquipment(car), [car]);
  const visibleEquipmentGroups = useMemo(() => {
    if (activeEquipTab === "all") return equipmentGroups;
    return equipmentGroups.filter((g) => g.name === activeEquipTab);
  }, [equipmentGroups, activeEquipTab]);

  // Technical specification cards with clean lucide-react icons
  const techSpecs = [
    {
      icon: Gauge,
      label: "Рабочий объём",
      value: car.engineVolume || "1.5 л Турбо",
    },
    {
      icon: Zap,
      label: "Мощность двигателя",
      value: car.enginePower || "181 л.с.",
    },
    {
      icon: Settings2,
      label: "Коробка передач",
      value: car.transmission || "Робот (DCT)",
    },
    {
      icon: Compass,
      label: "Привод",
      value: car.drive ? `${formatDrive(car.drive)}` : "Передний",
    },
    {
      icon: CarIcon,
      label: "Тип кузова",
      value: car.bodyConfiguration || car.bodyType || "Кроссовер 5 дв.",
    },
    {
      icon: Palette,
      label: "Цвет кузова",
      value: car.color || "Серый металлик",
    },
    {
      icon: Fuel,
      label: "Тип двигателя",
      value: car.engineType || "Бензин (АИ-92 / АИ-95)",
    },
    {
      icon: Calendar,
      label: "Год выпуска",
      value: `${car.year || "2025"} г.${car.generation ? ` · ${car.generation}` : ""}`,
    },
    {
      icon: FileCheck,
      label: "Документы и ПТС",
      value: "ЭПТС в наличии · Выдача за 1 день",
    },
    {
      icon: ShieldCheck,
      label: "Заводская гарантия",
      value: "5 лет или 150 000 км пробега",
    },
  ];

  // Similar cars in stock (same model or similar price, excluding current car)
  const similarCars = useMemo(() => {
    const others = allCars.filter((c) => c.id !== car.id && c.vin !== car.vin);
    const sameModel = others.filter((c) => c.model === car.model);
    if (sameModel.length >= 3) return sameModel.slice(0, 3);
    return [...sameModel, ...others.filter((c) => c.model !== car.model)].slice(0, 3);
  }, [allCars, car]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 overflow-x-hidden">
      {/* Official Branded Changan OEM Dealership Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-[72px] gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3.5 min-w-0 shrink-0">
              <button
                onClick={() => {
                  window.history.pushState({}, "", "/");
                  window.dispatchEvent(new PopStateEvent("popstate"));
                }}
                className="inline-flex items-center gap-1 sm:gap-1.5 text-zinc-900 hover:text-orange-600 border border-zinc-300 hover:border-zinc-900 px-2 sm:px-3 py-1.5 rounded-none transition-colors text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0 cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span className="hidden sm:inline">В каталог</span>
                <span className="sm:hidden">Каталог</span>
              </button>

              <div className="hidden sm:block w-px h-6 bg-zinc-200 shrink-0" />

              <div className="flex items-center gap-3 shrink-0">
                <img
                  src="/header-logo copy.svg"
                  alt="Changan"
                  width={148}
                  height={24}
                  className="h-4 w-[90px] sm:h-6 sm:w-[148px] object-contain object-left shrink-0"
                />
                <div className="hidden xl:block leading-tight shrink-0">
                  <div className="text-zinc-950 font-bold text-[13px] tracking-tight leading-none whitespace-nowrap">
                    ПРАГМАТИКА КУПЧИНО
                  </div>
                  <div className="text-zinc-500 text-[11px] mt-1 whitespace-nowrap">
                    Официальный дилер Changan
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Typographic Address & Hours */}
            <div className="hidden lg:flex items-center gap-6 text-xs text-zinc-600 shrink-0">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0" />
                <span className="font-medium text-zinc-900">
                  Санкт-Петербург, ул. Малая Балканская, д. 57
                </span>
              </div>
              <div className="w-px h-3.5 bg-zinc-200" aria-hidden="true" />
              <div className="text-zinc-500 tabular-nums whitespace-nowrap">
                Ежедневно <strong className="font-semibold text-zinc-800">09:00–21:00</strong>
              </div>
            </div>

            {/* Clean Phone Contact */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <a
                href="tel:+78127608508"
                className="group flex flex-col items-end text-right shrink-0"
              >
                <span className="text-zinc-950 group-hover:text-orange-600 font-bold text-[11px] sm:text-base tracking-tight tabular-nums transition-colors whitespace-nowrap">
                  +7 (812) 760-85-08
                </span>
                <span className="hidden sm:block text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                  Отдел продаж Changan
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Sub-bar: Clean Typographic Strip */}
        <div className="lg:hidden bg-zinc-50 border-t border-zinc-200/80 px-4 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] text-zinc-600">
            <span className="font-medium text-zinc-800 truncate">
              СПб, ул. Малая Балканская, д. 57
            </span>
            <span className="shrink-0 tabular-nums text-zinc-500">
              Ежедневно 09:00–21:00
            </span>
          </div>
        </div>

        <HeaderGarland />
      </header>

      <main className="pt-24 lg:pt-[72px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {/* Breadcrumbs */}
          <nav aria-label="Навигация" className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                window.history.pushState({}, "", "/");
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              Каталог автомобилей Changan
            </button>
            <span className="text-zinc-300" aria-hidden="true">/</span>
            <span className="text-zinc-600">{car.brand} {car.model}</span>
            {car.complectation && (
              <>
                <span className="text-zinc-300" aria-hidden="true">/</span>
                <span className="text-zinc-900 font-medium">Комплектация {car.complectation}</span>
              </>
            )}
          </nav>

          {/* Top Vehicle Identity Header Card */}
          <div className="bg-white rounded-lg border border-zinc-200/90 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  {car.complectation && (
                    <span className="font-bold uppercase tracking-wider text-orange-600">
                      Комплектация {car.complectation}
                    </span>
                  )}
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-semibold">
                    В наличии на складе в Санкт-Петербурге
                  </span>
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-zinc-500">Без пробега (0 км)</span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900 tracking-tight">
                  {title}{" "}
                  {car.complectation && (
                    <span className="font-normal text-zinc-500 text-xl sm:text-2xl">
                      {car.complectation}
                    </span>
                  )}
                </h1>

                <div className="text-xs sm:text-sm text-zinc-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {car.modification && <span>Модификация: <strong className="text-zinc-900">{car.modification}</strong></span>}
                  {car.generation && (
                    <>
                      <span className="text-zinc-300" aria-hidden="true">·</span>
                      <span>Поколение: {car.generation}</span>
                    </>
                  )}
                  {car.color && (
                    <>
                      <span className="text-zinc-300" aria-hidden="true">·</span>
                      <span>Цвет: <strong className="text-zinc-900">{car.color}</strong></span>
                    </>
                  )}
                </div>
              </div>

              {/* Official Stock & Warranty Summary (VIN hidden per user preference) */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-zinc-100">
                <div className="bg-zinc-50 border border-zinc-200/90 rounded-md px-3.5 py-2 flex items-center gap-2.5">
                  <FileCheck className="w-5 h-5 text-zinc-700 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                      Документы готовы
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-zinc-900 whitespace-nowrap">
                      ЭПТС в наличии · Выдача за 1 день
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50/70 border border-orange-200/80 rounded-md px-3.5 py-2 flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-orange-700 font-semibold">
                      Официальная гарантия
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-zinc-900 whitespace-nowrap">
                      5 лет / 150 000 км
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main 12-Column Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left 7 Columns: Gallery, Specs, Equipment, Privileges, Credit Calculator */}
            <div className="min-w-0 w-full lg:col-span-7 xl:col-span-8 space-y-6">
              {/* 1. Interactive Photo Gallery with Thumbnail Strip */}
              <InteractiveGallery photos={car.photos} alt={title} />

              {/* 2. Key Technical Specifications Grid (10 Cards with Lucide Icons) */}
              <div className="bg-white rounded-lg p-5 sm:p-7 border border-zinc-200/90 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-5 pb-3 border-b border-zinc-100">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-0.5 flex items-center gap-1.5">
                      <SlidersHorizontal size={13} />
                      <span>Паспорт модели</span>
                    </div>
                    <h2 className="font-bold text-lg sm:text-xl text-zinc-900 tracking-tight">
                      Технические характеристики
                    </h2>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
                    {car.brand} {car.model} · {car.year}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {techSpecs.map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="flex items-center gap-3.5 p-3.5 rounded-lg bg-zinc-50/80 border border-zinc-200/80 hover:border-zinc-300 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-md bg-white border border-zinc-200/90 flex items-center justify-center text-orange-600 shrink-0 shadow-2xs">
                        <Icon size={18} strokeWidth={1.8} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-zinc-500 font-medium">{label}</div>
                        <div className="text-sm font-bold text-zinc-900 truncate">{value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Detailed Equipment & Options Section («Комплектация и оснащение») */}
              <div className="bg-white rounded-lg p-5 sm:p-7 border border-zinc-200/90 shadow-xs">
                <div className="mb-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-0.5 flex items-center gap-1.5">
                    <Layers size={13} />
                    <span>Заводская спецификация</span>
                  </div>
                  <h2 className="font-bold text-lg sm:text-xl text-zinc-900 tracking-tight">
                    Комплектация «{car.complectation || "Люкс"}» и опции автомобиля
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                    Полный перечень систем безопасности, комфорта и зимней адаптации для российского климата
                  </p>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-5 border-b border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setActiveEquipTab("all")}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      activeEquipTab === "all"
                        ? "bg-orange-600 text-white"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900"
                    }`}
                  >
                    Все категории ({equipmentGroups.reduce((acc, g) => acc + g.items.length, 0)})
                  </button>
                  {equipmentGroups.map((g) => (
                    <button
                      key={g.name}
                      type="button"
                      onClick={() => setActiveEquipTab(g.name)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        activeEquipTab === g.name
                          ? "bg-orange-600 text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900"
                      }`}
                    >
                      {g.name} ({g.items.length})
                    </button>
                  ))}
                </div>

                {/* Equipment Groups List */}
                <div className="space-y-5">
                  {visibleEquipmentGroups.map((group) => (
                    <div
                      key={group.name}
                      className="rounded-lg bg-zinc-50/70 border border-zinc-200/80 p-4 sm:p-5"
                    >
                      <h3 className="text-sm sm:text-base font-bold text-zinc-900 mb-3 flex items-center justify-between">
                        <span>{group.name}</span>
                        <span className="text-xs font-normal text-zinc-400 tabular-nums">
                          {group.items.length} опций
                        </span>
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {group.items.map((item) => (
                          <div
                            key={item}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 bg-white p-2.5 rounded border border-zinc-200/70"
                          >
                            <CheckCircle2
                              size={15}
                              className="text-orange-600 shrink-0 mt-0.5"
                            />
                            <span className="leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Official Dealership Privileges Included with Purchase */}
              <div className="bg-white rounded-lg p-5 sm:p-7 border border-zinc-200/90 shadow-xs">
                <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-0.5 flex items-center gap-1.5">
                  <Sparkles size={13} />
                  <span>Привилегии официального дилера</span>
                </div>
                <h2 className="font-bold text-lg sm:text-xl text-zinc-900 mb-4 tracking-tight">
                  Что включено при покупке в «Прагматика Купчино»
                </h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/80 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                      <Snowflake size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-zinc-900">Зимние шины в подарок</div>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                        Комплект сезонной резины и дополнительное оборудование при бронировании онлайн
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/80 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                      <Percent size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-zinc-900">Кредит Changan Finance от 0,01%</div>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                        Прямая субсидия производителя, одобрение до 94% в 15 банках-партнёрах
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/80 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                      <RefreshCw size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-zinc-900">Оценка Trade-in до +10% к рынку</div>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                        Честная диагностика за 0 ₽ и мгновенный зачёт стоимости старого автомобиля
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/80 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                      <Award size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-zinc-900">Пятое ТО в подарок и кешбэк</div>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                        Обслуживание у официального дилера со складом оригинальных запчастей в РФ
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Credit Calculator for this Vehicle */}
              <CreditBlock carPrice={finalPrice || bPrice} carTitle={title} />
            </div>

            {/* Right 5 Columns: Sticky Contiguous Purchase & Configuration Sidebar */}
            <div className="min-w-0 w-full lg:col-span-5 xl:col-span-4 space-y-5 lg:sticky lg:top-20">
              {/* Price & Discount Configurator Card */}
              <div className="bg-white rounded-lg p-5 sm:p-6 border border-zinc-200/90 shadow-sm">
                <div className="pb-4 mb-4 border-b border-zinc-100">
                  <div className="text-xs text-zinc-500 mb-1">
                    Стоимость автомобиля с учётом выбранных программ:
                  </div>

                  {hasAnyDiscount ? (
                    <>
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <div className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight tabular-nums">
                          <RollingNumber value={finalPrice} />
                          <a
                            href="#price-disclaimer"
                            className="text-orange-600 text-sm font-bold align-super ml-1 hover:text-orange-500"
                            onClick={(e) => {
                              e.preventDefault();
                              document
                                .getElementById("price-disclaimer")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }}
                          >
                            *
                          </a>
                        </div>
                        <div className="text-zinc-400 text-sm line-through tabular-nums">
                          {formatPrice(bPrice)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs">
                        <span className="text-emerald-600 font-bold tabular-nums">
                          Ваша прямая выгода: <RollingNumber value={selectedDiscount} prefix="−" />
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            document
                              .getElementById("car-credit-calculator")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="text-zinc-600 hover:text-orange-600 underline underline-offset-2 tabular-nums cursor-pointer"
                        >
                          В кредит от {formatPrice(monthlyFrom)}/мес.
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight tabular-nums">
                        <RollingNumber value={bPrice} />
                        <a
                          href="#price-disclaimer"
                          className="text-orange-600 text-sm font-bold align-super ml-1 hover:text-orange-500"
                          onClick={(e) => {
                            e.preventDefault();
                            document
                              .getElementById("price-disclaimer")
                              ?.scrollIntoView({ behavior: "smooth" });
                          }}
                        >
                          *
                        </a>
                      </div>
                      <div className="text-xs text-zinc-500 mt-1 tabular-nums">
                        Базовая цена · В кредит от {formatPrice(monthlyFrom)}/мес.
                      </div>
                    </>
                  )}
                  <p className="text-[11px] leading-snug text-zinc-400 mt-2">
                    *стоимость указана без учета дополнительного оборудования с учетом всех выгод
                  </p>
                </div>

                {/* Interactive Discount Switches */}
                {hasDiscounts && (
                  <div className="p-3.5 bg-zinc-50 rounded-md border border-zinc-200/90">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2.5 flex items-center gap-1.5">
                      <Tag size={12} className="text-orange-600" />
                      <span>Настройте программы выгоды</span>
                    </div>
                    <div className="space-y-2.5">
                      {tDiscount > 0 && (
                        <label className="flex items-center justify-between cursor-pointer select-none">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={discounts.tradein}
                              onChange={() => toggle("tradein")}
                              className="w-4 h-4 accent-orange-600 cursor-pointer rounded"
                            />
                            <span className="text-xs sm:text-sm text-zinc-800 font-medium">
                              {isHunter ? "Программа Лизинга" : "Бонус по Trade-in"}
                            </span>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-emerald-600 tabular-nums">
                            −{formatPrice(tDiscount)}
                          </span>
                        </label>
                      )}
                      {cDiscount > 0 && (
                        <label className="flex items-center justify-between cursor-pointer select-none">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={discounts.credit}
                              onChange={() => toggle("credit")}
                              className="w-4 h-4 accent-orange-600 cursor-pointer rounded"
                            />
                            <span className="text-xs sm:text-sm text-zinc-800 font-medium">
                              Субсидия Changan Finance
                            </span>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-emerald-600 tabular-nums">
                            −{formatPrice(cDiscount)}
                          </span>
                        </label>
                      )}
                      {iDiscount > 0 && (
                        <label className="flex items-center justify-between cursor-pointer select-none">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={discounts.insurance}
                              onChange={() => toggle("insurance")}
                              className="w-4 h-4 accent-orange-600 cursor-pointer rounded"
                            />
                            <span className="text-xs sm:text-sm text-zinc-800 font-medium">
                              Выгода при страховании
                            </span>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-emerald-600 tabular-nums">
                            −{formatPrice(iDiscount)}
                          </span>
                        </label>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Booking Card */}
              <BookingBlock car={car} finalPrice={finalPrice || bPrice} />

              {/* Express Trade-in Card */}
              <TradeInBlock carTitle={title} />

              {/* Dealership Contact Card */}
              <div className="bg-white rounded-lg p-5 border border-zinc-200/90 shadow-xs">
                <div className="font-bold text-zinc-900 text-sm mb-3">
                  Официальный дилер Changan «Прагматика»
                </div>
                <div className="space-y-2.5 text-xs sm:text-sm text-zinc-600">
                  <div className="flex items-start gap-2.5">
                    <MapPin size={15} className="text-orange-600 mt-0.5 flex-shrink-0" />
                    <span>г. Санкт-Петербург, ул. Малая Балканская, д. 57</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock size={15} className="text-orange-600 flex-shrink-0" />
                    <span className="tabular-nums">Ежедневно: 9:00 — 21:00</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone size={15} className="text-orange-600 flex-shrink-0" />
                    <a
                      href="tel:+78127608508"
                      className="text-zinc-900 hover:text-orange-600 transition-colors font-bold tabular-nums"
                    >
                      +7 (812) 760-85-08
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Cars in Stock Section */}
          {similarCars.length > 0 && (
            <section className="pt-6 border-t border-zinc-200/80">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-0.5">
                    Склад дилера в Купчино
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                    Другие автомобили Changan в наличии
                  </h2>
                </div>
                <button
                  onClick={() => {
                    window.history.pushState({}, "", "/");
                    window.dispatchEvent(new PopStateEvent("popstate"));
                  }}
                  className="text-xs sm:text-sm font-semibold text-orange-600 hover:text-orange-500 flex items-center gap-1 cursor-pointer"
                >
                  <span>Весь каталог</span>
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {similarCars.map((sim) => {
                  const simTitle = getCarTitle(sim);
                  const simPrice = sim.priceWithDiscount || sim.price;
                  return (
                    <div
                      key={sim.id}
                      onClick={() => {
                        const simId = sim.vin || sim.id;
                        window.history.pushState({}, "", `/car/${encodeURIComponent(simId)}`);
                        window.dispatchEvent(new PopStateEvent("popstate"));
                      }}
                      className="bg-white rounded-lg border border-zinc-200/90 hover:border-zinc-300 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col"
                    >
                      <div className="relative w-full aspect-[4/3] bg-zinc-100 overflow-hidden">
                        <img
                          src={sim.photos[0] || "/main.jpg"}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (e.currentTarget.dataset.fb) return;
                            e.currentTarget.dataset.fb = "1";
                            e.currentTarget.src = "/main.jpg";
                          }}
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none select-none"
                        />
                        <img
                          src={sim.photos[0] || "/main.jpg"}
                          alt={simTitle}
                          className="absolute inset-0 z-[1] w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (e.currentTarget.dataset.fb) return;
                            e.currentTarget.dataset.fb = "1";
                            e.currentTarget.src = "/main.jpg";
                          }}
                        />
                        <div className="absolute top-2.5 left-2.5 z-[2] bg-white/95 text-zinc-900 text-[11px] font-semibold px-2 py-0.5 rounded border border-zinc-200">
                          В наличии с ЭПТС
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          {sim.complectation && (
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
                              {sim.complectation}
                            </div>
                          )}
                          <div className="font-bold text-zinc-900 text-base group-hover:text-orange-600 transition-colors">
                            {simTitle}
                          </div>
                          <div className="text-xs text-zinc-500 mt-0.5 truncate">
                            {[sim.modification, sim.color].filter(Boolean).join(" · ")}
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-zinc-100">
                          <div className="flex items-center justify-between">
                            <div className="font-bold text-zinc-900 text-lg tabular-nums">
                              от {formatPrice(simPrice)}
                              <span className="text-orange-500 text-xs font-bold align-super ml-0.5">*</span>
                            </div>
                            <span className="text-xs font-semibold text-orange-600 flex items-center gap-1">
                              <span>Смотреть</span>
                              <ArrowRight size={13} />
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug text-zinc-400 mt-1.5">
                            *стоимость указана без учета дополнительного оборудования с учетом всех выгод
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Dealership Contacts & Yandex Map Section at the Bottom */}
          <section className="pt-6 border-t border-zinc-200/80">
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="lg:col-span-5 bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
                    <Navigation className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Как добраться</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                    Автомобиль находится на складе в Купчино
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    Приезжайте на осмотр и тест-драйв {title}. Оформление сделки и выдача автомобиля с ЭПТС возможны за 1 визит.
                  </p>
                  <div className="space-y-3 pt-2 border-t border-zinc-100 text-xs sm:text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin size={16} className="text-orange-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-zinc-500 text-xs">Адрес дилерского центра:</div>
                        <div className="font-semibold text-zinc-900">
                          г. Санкт-Петербург, ул. Малая Балканская, д. 57
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock size={16} className="text-orange-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-zinc-500 text-xs">Время работы:</div>
                        <div className="font-semibold text-zinc-900 tabular-nums">
                          Ежедневно с 9:00 до 21:00
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone size={16} className="text-orange-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-zinc-500 text-xs">Отдел продаж:</div>
                        <a
                          href="tel:+78127608508"
                          className="font-bold text-zinc-900 hover:text-orange-600 tabular-nums"
                        >
                          +7 (812) 760-85-08
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-7">
                <YandexMapEmbed />
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
