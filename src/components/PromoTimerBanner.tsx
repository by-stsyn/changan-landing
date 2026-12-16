import React from "react";
import { Snowflake, ShieldCheck, Clock, ArrowRight } from "lucide-react";
import Timer from "./Timer";
import SnowCap from "./SnowCap";

interface PromoTimerBannerProps {
  onClaim: () => void;
}

export default function PromoTimerBanner({ onClaim }: PromoTimerBannerProps) {
  return (
    <section className="relative z-20 bg-white border-b border-zinc-200/90 shadow-xs py-5 sm:py-7 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 lg:gap-8">
          {/* Left Column: Year-End & Pre-Recycling-Fee Price Lock Offer */}
          <div className="flex items-start gap-3.5 sm:gap-4 flex-1 min-w-0 text-left">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-orange-50 border border-orange-200/80 flex items-center justify-center shrink-0 mt-0.5 text-orange-600">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 mb-1">
                <span className="font-bold text-orange-600 uppercase tracking-wider text-[11px] sm:text-xs">
                  До повышения утильсбора
                </span>
                <span className="text-zinc-300" aria-hidden="true">·</span>
                <span className="text-zinc-800 font-semibold">
                  Условия до конца года
                </span>
              </div>

              <h2 className="text-base sm:text-xl lg:text-[21px] font-bold text-zinc-900 tracking-tight leading-[1.35]">
                Фиксируем цены{" "}
                <span className="text-orange-600 underline decoration-orange-300 decoration-2 underline-offset-4">
                  до&nbsp;индексации утильсбора
                </span>
              </h2>

              <div className="text-xs sm:text-sm text-zinc-600 mt-1 flex items-start sm:items-center gap-1.5">
                <Snowflake className="w-4 h-4 text-orange-600 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  Выгода до&nbsp;
                  <strong className="text-zinc-900 font-semibold tabular-nums whitespace-nowrap">
                    1&nbsp;240&nbsp;000&nbsp;₽
                  </strong>{" "}
                  + зимняя резина в&nbsp;подарок* при бронировании до&nbsp;конца года
                </span>
              </div>
            </div>
          </div>

          {/* Center Column: Light Chronometer Dashboard */}
          <div className="relative flex flex-col items-center justify-center bg-zinc-50 border border-zinc-200/90 rounded-lg px-3 sm:px-5 py-3 shrink-0">
            <SnowCap variant="card" />
            <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-2 flex items-center gap-1.5 select-none">
              <Clock className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>До конца действия условий:</span>
            </div>
            <Timer />
          </div>

          {/* Right Column: Action Button */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-2 w-full lg:w-auto shrink-0">
            <button
              onClick={onClaim}
              className="relative w-full lg:w-auto bg-orange-600 hover:bg-orange-500 active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-md shadow-sm transition-all duration-150 flex items-center justify-center gap-2 text-sm tracking-wide group whitespace-nowrap cursor-pointer"
            >
              <SnowCap variant="button" />
              <span>Зафиксировать цену</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
            <span className="text-[11px] text-zinc-500 text-center tabular-nums">
              Без предоплаты · До конца года
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
