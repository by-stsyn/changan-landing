import { useState, FormEvent } from "react";
import { Phone, User, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import PhoneInput from "./PhoneInput";
import { isPhoneValid } from "../utils/phoneMask";
import { submitApplication } from "../utils/submitLead";
import SnowCap from "./SnowCap";

interface LeadFormProps {
  formType: string;
  submitLabel?: string;
  dark?: boolean;
  carTitle?: string;
  carId?: string;
  extraFields?: Record<string, string>;
  onSuccess?: () => void;
}

export default function LeadForm({
  formType,
  submitLabel = "Отправить заявку",
  dark,
  carTitle,
  carId,
  extraFields,
  onSuccess,
}: LeadFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const phoneReady = isPhoneValid(phone);

  const inputClass = `w-full rounded-md px-3.5 py-2.5 text-sm outline-none transition-colors duration-150 border ${
    dark
      ? "bg-zinc-950/80 border-white/15 text-white placeholder-zinc-500 focus:border-orange-500"
      : "bg-white border-zinc-200/90 text-zinc-900 placeholder-zinc-400 focus:border-orange-500"
  }`;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!phoneReady || !consent) return;

    setIsSubmitting(true);
    setIsError(false);

    try {
      const ok = await submitApplication({
        name,
        phone,
        formType,
        subject: `🔔 Changan Купчино | ${formType || "Новая заявка с сайта"}`,
        calltouchSubject: `Changan Купчино | ${formType || "Заявка с формы"}`,
        calltouchComment: `Форма: LeadForm (${formType}) | ${carTitle || ""} | ${carId || ""}`,
        calltouchTags: ["changan_kupchino", formType, carId].filter(Boolean).join(","),
        carTitle: carTitle || "Не указан",
        carId: carId || "Не указан",
        extraFields,
      });

      if (ok) {
        setIsSuccess(true);
        if (onSuccess) onSuccess();
      } else {
        setIsError(true);
      }
    } catch {
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-2.5 text-center">
        <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className={`font-bold text-base ${dark ? "text-white" : "text-zinc-900"}`}>
          Заявка принята
        </div>
        <div className={`text-xs leading-relaxed max-w-xs ${dark ? "text-zinc-400" : "text-zinc-500"}`}>
          Специалист отдела продаж свяжется с вами в течение 5 минут
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="relative">
        <User size={15} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${dark ? "text-zinc-500" : "text-zinc-400"}`} />
        <input
          type="text"
          placeholder="Ваше имя"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${inputClass} pl-10`}
        />
      </div>
      <div className="relative">
        <Phone size={15} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${dark ? "text-zinc-500" : "text-zinc-400"}`} />
        <PhoneInput
          value={phone}
          onChange={setPhone}
          required
          className={`${inputClass} pl-10`}
        />
      </div>

      <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors duration-150 cursor-pointer ${
            consent
              ? "bg-orange-600 border-orange-600 text-white"
              : dark
              ? "border-white/30 bg-zinc-900"
              : "border-zinc-300 bg-white"
          }`}
        >
          {consent && (
            <svg width="8" height="6" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className={`text-[11px] leading-snug ${dark ? "text-zinc-400" : "text-zinc-500"}`}>
          Я даю согласие группе компаний «Прагматика» на{" "}
          <a
            href="/privacy-policy.pdf"
            className={`underline hover:text-orange-600 transition-colors ${dark ? "text-zinc-300" : "text-zinc-700"}`}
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

      {isError && (
        <div className="text-red-500 text-xs px-1">Ошибка отправки. Попробуйте ещё раз.</div>
      )}
      <div className="relative">
        <SnowCap variant="button" />
        <button
          type="submit"
          disabled={isSubmitting || !phoneReady || !consent}
          className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-all duration-150 shadow-sm flex items-center justify-center gap-2 text-sm tracking-wide group"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Отправка...</span>
            </>
          ) : (
            <>
              <span>{submitLabel}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
