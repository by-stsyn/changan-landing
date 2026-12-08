import React from "react";
import { ArrowRight } from "lucide-react";

interface HeroProps {
  onScrollToCatalog: () => void;
  onCTAClick: () => void;
  onGetFinalPrice?: () => void;
}

export default function Hero({ onScrollToCatalog, onCTAClick, onGetFinalPrice }: HeroProps) {
  const handleFinalPrice = onGetFinalPrice || onCTAClick;

  return (
    <section className="relative min-h-[82vh] sm:min-h-[86vh] lg:min-h-[88vh] flex items-center text-white overflow-hidden pt-28 pb-14 sm:pt-32 sm:pb-24 lg:py-28 bg-zinc-950">
      {/* 1. Desktop Background Image: Shifted right with smooth dark blend */}
      <div className="hidden sm:block absolute inset-0 z-0 select-none pointer-events-none overflow-hidden">
        <img
          src="/main.banner.webp"
          alt="Новый Changan — Официальный дилер Прагматика Купчино"
          className="w-full h-full object-cover object-[68%_center] scale-[1.06] translate-x-[6%] sm:translate-x-[8%] lg:translate-x-[10%]"
          loading="eager"
        />

        {/* Smooth dark gradient dissolving into deep zinc-950 */}
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 from-22% via-zinc-950/80 via-48% to-transparent to-78%" />
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-zinc-950 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-zinc-950 to-transparent" />
      </div>

      {/* 2. Content Container: Wide enough so headline, UTPs, and buttons never wrap awkwardly */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-xl lg:max-w-2xl space-y-5 sm:space-y-7">
          {/* Editorial Kicker: Recycling fee & year-end terms */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2.5 text-xs sm:text-[13px] tracking-wide">
            <span className="font-semibold text-orange-400 uppercase tracking-[0.08em]">
              До&nbsp;повышения утильсбора
            </span>
            <span className="hidden sm:inline text-zinc-600" aria-hidden="true">·</span>
            <span className="text-zinc-200 font-medium">
              Выгодные условия до&nbsp;конца года
            </span>
          </div>

          {/* Main Headline: Clean hierarchy without breaking 1 240 000 ₽ */}
          <div className="space-y-3 sm:space-y-4">
            <h1 className="text-[26px] sm:text-4xl lg:text-[48px] font-black tracking-tight text-white leading-[1.12]">
              Новые Changan
              <span className="block mt-1 sm:mt-2 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-400 to-amber-300">
                с&nbsp;выгодой{" "}
                <span className="whitespace-nowrap">до&nbsp;1&nbsp;240&nbsp;000&nbsp;₽</span>
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed max-w-lg">
              Успейте зафиксировать цену на&nbsp;автомобили с&nbsp;ЭПТС в&nbsp;наличии до&nbsp;изменения утильсбора и&nbsp;конца года. Есть расчёт от&nbsp;другого дилера&nbsp;—{" "}
              <span className="text-white font-medium">сделаем предложение выгоднее.</span>
            </p>
          </div>

          {/* Mobile Car Image Showcase */}
          <div className="sm:hidden relative w-full aspect-[16/9] rounded overflow-hidden my-2 border border-white/15 bg-zinc-900">
            <img
              src="/main.banner.webp"
              alt="Новые автомобили Changan в наличии"
              className="w-full h-full object-cover object-[55%_center]"
              loading="eager"
            />
          </div>

          {/* 3. Key Automotive UTP Metrics */}
          <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-8 py-1">
            <div>
              <div className="text-xl sm:text-3xl lg:text-[34px] font-black text-white tracking-tight whitespace-nowrap tabular-nums leading-none">
                от&nbsp;0,01%
              </div>
              <div className="text-[11px] sm:text-xs text-zinc-400 mt-2 font-normal tracking-wide whitespace-nowrap">
                Кредитная ставка
              </div>
            </div>

            <div className="w-px h-10 bg-white/15 shrink-0" />

            <div>
              <div className="text-xl sm:text-3xl lg:text-[34px] font-black text-white tracking-tight whitespace-nowrap tabular-nums leading-none">
                0&nbsp;₽
              </div>
              <div className="text-[11px] sm:text-xs text-zinc-400 mt-2 font-normal tracking-wide whitespace-nowrap">
                Первый взнос
              </div>
            </div>

            <div className="w-px h-10 bg-white/15 shrink-0" />

            <div>
              <div className="text-xl sm:text-3xl lg:text-[34px] font-black text-white tracking-tight whitespace-nowrap tabular-nums leading-none">
                60+
              </div>
              <div className="text-[11px] sm:text-xs text-zinc-400 mt-2 font-normal tracking-wide whitespace-nowrap">
                Авто с&nbsp;ЭПТС
              </div>
            </div>
          </div>

          {/* 4. Action Buttons: Single-line, non-breaking labels */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 pt-1">
            <button
              onClick={handleFinalPrice}
              className="h-12 sm:h-14 px-7 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 active:scale-[0.99] text-white font-bold rounded transition-all shadow-lg shadow-black/40 border-t border-white/20 flex items-center justify-center gap-2.5 text-sm sm:text-[15px] whitespace-nowrap shrink-0 group cursor-pointer"
            >
              <span>Получить финальную цену</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>

            <button
              onClick={onScrollToCatalog}
              className="h-12 sm:h-14 px-7 bg-white/[0.06] hover:bg-white/[0.12] active:scale-[0.99] border border-white/25 hover:border-white/40 text-white font-semibold rounded transition-all flex items-center justify-center text-sm sm:text-[15px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Каталог авто в&nbsp;наличии
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
