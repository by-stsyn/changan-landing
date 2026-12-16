import { useState, useMemo } from "react";
import { Percent, ShieldCheck } from "lucide-react";
import { formatPrice } from "../utils/format";
import LeadForm from "./LeadForm";
import RollingNumber from "./RollingNumber";
import SnowCap from "./SnowCap";

const MIN_PRICE = 1500000;
const MAX_PRICE = 7000000;
const CREDIT_TERMS = [12, 24, 36, 48, 60, 72, 84];
const CREDIT_RATE = 0.0001;

export default function Calculator() {
  const [carPrice, setCarPrice] = useState(2500000);
  const [hasTradeIn, setHasTradeIn] = useState(false);
  const [tradeInValue, setTradeInValue] = useState(800000);
  const [initialPaymentPct, setInitialPaymentPct] = useState(20);
  const [term, setTerm] = useState(60);

  const result = useMemo(() => {
    const tradeInBonus = hasTradeIn ? tradeInValue : 0;
    const initialPayment = Math.round(carPrice * (initialPaymentPct / 100));
    const loanAmount = carPrice - initialPayment - tradeInBonus;

    const monthlyRate = CREDIT_RATE / 12;
    let monthlyPayment = 0;
    if (monthlyRate === 0) {
      monthlyPayment = Math.max(loanAmount, 0) / term;
    } else {
      monthlyPayment =
        (Math.max(loanAmount, 0) * (monthlyRate * Math.pow(1 + monthlyRate, term))) /
        (Math.pow(1 + monthlyRate, term) - 1);
    }

    return {
      tradeInBonus,
      initialPayment,
      loanAmount: Math.max(loanAmount, 0),
      monthlyPayment: Math.round(monthlyPayment),
    };
  }, [carPrice, hasTradeIn, tradeInValue, initialPaymentPct, term]);

  const ratePercent = (CREDIT_RATE * 100).toFixed(2);

  const calcSummary = `Авто за ${formatPrice(carPrice)}, Взнос: ${formatPrice(result.initialPayment)} (${initialPaymentPct}%), ${
    hasTradeIn ? `Сдает авто: ${formatPrice(result.tradeInBonus)}, ` : ""
  }Срок: ${term} мес, Платёж: ${formatPrice(result.monthlyPayment)}/мес.`;

  return (
    <section className="py-14 sm:py-20 bg-zinc-50 text-zinc-900 border-b border-zinc-200/80 overflow-hidden relative">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2.5">
            <Percent className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Финансовые программы Changan Finance</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-2.5">
            Кредитный калькулятор{" "}
            <span className="font-semibold text-zinc-900">от 0,01%</span>
          </h2>
          <p className="text-zinc-500 text-sm sm:text-base">
            Рассчитайте комфортный ежемесячный платёж с учётом первого взноса и программы Trade-in
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column: Controls (Light Theme) */}
          <div className="lg:col-span-7 bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-7 space-y-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                <span className="text-zinc-700 font-medium">Стоимость автомобиля</span>
                <span className="text-orange-600 font-bold tabular-nums text-base">
                  <RollingNumber value={carPrice} />
                </span>
              </div>
              <input
                type="range"
                min={MIN_PRICE}
                max={MAX_PRICE}
                step={50000}
                value={carPrice}
                onChange={(e) => setCarPrice(Number(e.target.value))}
                className="w-full accent-orange-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-zinc-400 mt-1.5 tabular-nums">
                <span>{formatPrice(MIN_PRICE)}</span>
                <span>{formatPrice(MAX_PRICE)}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
                <span className="text-zinc-700 font-medium">Первоначальный взнос</span>
                <span className="text-zinc-900 font-bold tabular-nums">
                  <span className="text-orange-600">{initialPaymentPct}%</span> · {formatPrice(result.initialPayment)}
                </span>
              </div>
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

            <div className="pt-2 border-t border-zinc-100">
              <label className="flex items-center justify-between gap-3 cursor-pointer py-2 select-none">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900">Зачёт автомобиля по Trade-in</div>
                  <div className="text-xs text-zinc-500">Снижает сумму кредита и даёт дополнительную субсидию</div>
                </div>
                <input
                  type="checkbox"
                  checked={hasTradeIn}
                  onChange={(e) => setHasTradeIn(e.target.checked)}
                  className="sr-only"
                />
                <div
                  role="switch"
                  aria-checked={hasTradeIn}
                  className={`w-11 h-6 rounded-full transition-colors duration-200 relative cursor-pointer flex-shrink-0 ${
                    hasTradeIn ? "bg-orange-600" : "bg-zinc-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow-sm absolute top-0.5 left-0 transition-transform duration-200 ${
                      hasTradeIn ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </div>
              </label>

              {hasTradeIn && (
                <div className="mt-3 p-3.5 bg-zinc-50 rounded-md border border-zinc-200/80">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-zinc-600">Оценочная стоимость вашего авто:</span>
                    <span className="text-orange-600 font-bold tabular-nums">
                      {formatPrice(tradeInValue)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={200000}
                    max={5000000}
                    step={50000}
                    value={tradeInValue}
                    onChange={(e) => setTradeInValue(Number(e.target.value))}
                    className="w-full accent-orange-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-zinc-400 mt-1 tabular-nums">
                    <span>200 000 ₽</span>
                    <span>5 000 000 ₽</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-zinc-100">
              <label className="block text-xs sm:text-sm text-zinc-700 mb-2.5 font-medium">
                Срок кредитования (месяцев)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {CREDIT_TERMS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTerm(t)}
                    className={`py-2 px-1.5 sm:px-2 rounded-md text-xs sm:text-sm font-semibold tabular-nums transition-colors duration-150 border whitespace-nowrap ${
                      term === t
                        ? "bg-orange-600 border-orange-600 text-white shadow-2xs"
                        : "bg-zinc-50 border-zinc-200/90 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    {t} мес
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Summary + Form (Light Theme) */}
          <div className="lg:col-span-5">
            <div className="relative bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-7 shadow-sm">
              <SnowCap variant="card" />
              <div className="pb-5 mb-5 border-b border-zinc-100">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-zinc-500 mb-1">
                  <span>Ориентировочный платёж</span>
                  <span className="text-orange-600 font-semibold tabular-nums">
                    Ставка от {ratePercent}% годовых
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight tabular-nums">
                    <RollingNumber value={result.monthlyPayment} />
                  </span>
                  <span className="text-zinc-500 text-sm">/ мес.</span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-zinc-100 text-xs">
                  <div>
                    <div className="text-zinc-500">Сумма кредита</div>
                    <div className="text-zinc-900 font-semibold tabular-nums mt-0.5">
                      <RollingNumber value={result.loanAmount} />
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Первый взнос {hasTradeIn ? "+ Trade-in" : ""}</div>
                    <div className="text-zinc-900 font-semibold tabular-nums mt-0.5">
                      <RollingNumber value={result.initialPayment + result.tradeInBonus} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <div className="text-sm font-bold text-zinc-900">Зафиксировать расчёт кредита</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Одобрение онлайн по 2 документам за 15 минут
                </div>
              </div>

              <LeadForm
                formType="calculator"
                submitLabel="Оформить заявку по этим условиям"
                carTitle={calcSummary}
                extraFields={{
                  "Стоимость автомобиля": formatPrice(carPrice),
                  "Первоначальный взнос": `${formatPrice(result.initialPayment)} (${initialPaymentPct}%)`,
                  "Зачёт по Trade-in": hasTradeIn ? `Да (${formatPrice(result.tradeInBonus)})` : "Нет",
                  "Срок кредита": `${term} мес.`,
                  "Сумма кредита": formatPrice(result.loanAmount),
                  "Ежемесячный платёж": `${formatPrice(result.monthlyPayment)} / мес.`,
                  "Процентная ставка": `от ${ratePercent}% годовых`,
                }}
              />

              <div className="text-[11px] text-zinc-500 text-center flex items-center justify-center gap-1.5 pt-3 mt-3 border-t border-zinc-100">
                <ShieldCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>Без обязательного КАСКО и скрытых комиссий</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
