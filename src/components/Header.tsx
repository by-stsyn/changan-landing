import React, { useState, useEffect } from "react";
import { Phone, Menu, X, ArrowRight, Snowflake } from "lucide-react";
import HeaderGarland from "./HeaderGarland";
import { useFestive } from "../context/FestiveContext";

interface HeaderProps {
  onCTAClick: () => void;
  onScrollToCatalog?: () => void;
}

export default function Header({ onCTAClick, onScrollToCatalog }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { enabled: festiveEnabled, toggle: toggleFestive } = useFestive();

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleCatalogClick = () => {
    setMobileMenuOpen(false);
    if (onScrollToCatalog) {
      onScrollToCatalog();
    }
  };

  const handleCTAClick = () => {
    setMobileMenuOpen(false);
    onCTAClick();
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-zinc-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[72px] gap-4">
            {/* 1. Brand Zone: Official Changan Logo + Dealership Name */}
            <div className="flex items-center gap-3.5 min-w-0 shrink-0">
              <a href="/" className="shrink-0 flex items-center" aria-label="Changan Прагматика Купчино">
                <img
                  src="/header-logo copy.svg"
                  alt="Changan — Официальный дилер"
                  width={154}
                  height={24}
                  className="h-[21px] w-[135px] sm:h-[24px] sm:w-[154px] object-contain object-left shrink-0"
                />
              </a>

              <div className="hidden min-[1400px]:flex items-center gap-3.5 shrink-0">
                <div className="w-px h-7 bg-zinc-200 shrink-0" />
                <div className="leading-tight shrink-0">
                  <div className="font-bold text-zinc-950 text-[13px] tracking-tight whitespace-nowrap">
                    Прагматика Купчино
                  </div>
                  <div className="text-zinc-500 text-[11px] font-normal mt-0.5 whitespace-nowrap">
                    Официальный дилер Changan
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Center Zone: Clean Unboxed Address & Working Hours */}
            <div className="hidden xl:flex items-center gap-3 text-xs text-zinc-600 shrink-0">
              <span className="text-zinc-900 font-medium whitespace-nowrap">
                Санкт-Петербург, ул. Малая Балканская, д.&nbsp;57
              </span>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <span className="text-zinc-500 whitespace-nowrap tabular-nums">
                Ежедневно 09:00–21:00
              </span>
            </div>

            {/* 3. Right Zone: Direct Phone + Architectural OEM Action Button */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <a
                href="tel:+78127608508"
                className="group flex flex-col items-end justify-center text-right shrink-0"
                aria-label="Позвонить в отдел продаж +7 (812) 760-85-08"
              >
                <span className="hidden sm:block text-sm lg:text-[15px] font-bold text-zinc-950 group-hover:text-orange-600 transition-colors tracking-tight tabular-nums whitespace-nowrap leading-none">
                  +7 (812) 760-85-08
                </span>
                <span className="hidden sm:block text-[10px] text-zinc-400 font-medium mt-1 whitespace-nowrap leading-none">
                  Отдел продаж Changan
                </span>
                <span className="sm:hidden flex items-center justify-center w-9 h-9 border border-zinc-200 text-zinc-900 hover:border-zinc-400 transition-colors">
                  <Phone size={15} />
                </span>
              </a>

              <button
                type="button"
                onClick={toggleFestive}
                aria-pressed={festiveEnabled}
                aria-label={
                  festiveEnabled
                    ? "Выключить новогоднее оформление"
                    : "Включить новогоднее оформление"
                }
                title={
                  festiveEnabled
                    ? "Выключить снег и гирлянду"
                    : "Включить снег и гирлянду"
                }
                className={`hidden sm:flex items-center justify-center w-9 h-9 border transition-colors shrink-0 cursor-pointer ${
                  festiveEnabled
                    ? "border-orange-200 bg-orange-50/70 text-orange-600 hover:border-orange-400 hover:bg-orange-50"
                    : "border-zinc-200 bg-white text-zinc-400 hover:border-zinc-400 hover:text-zinc-700"
                }`}
              >
                <Snowflake size={16} />
              </button>

              <button
                onClick={onCTAClick}
                className="bg-zinc-950 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold px-3.5 py-2 sm:px-5 sm:py-2.5 transition-colors duration-150 whitespace-nowrap text-xs tracking-wide cursor-pointer shrink-0"
              >
                <span className="hidden sm:inline">Получить предложение</span>
                <span className="sm:hidden">Заявка</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(true)}
                className="sm:hidden flex items-center justify-center w-9 h-9 border border-zinc-200 text-zinc-900 hover:bg-zinc-50 transition-colors shrink-0"
                aria-label="Открыть меню"
              >
                <Menu size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Mobile/Tablet Address & Working Hours Bar */}
        <div className="xl:hidden bg-zinc-50 border-t border-zinc-200/70 px-4 sm:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] text-zinc-600">
            <span className="font-medium text-zinc-800 truncate">
              СПб, ул. Малая Балканская, д. 57
            </span>
            <span className="shrink-0 tabular-nums text-zinc-500">
              Ежедневно 09:00–21:00
            </span>
          </div>
        </div>

        {/* Slim New Year's catenary garland hanging cleanly below the header */}
        <HeaderGarland />
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden flex flex-col bg-white text-zinc-900 animate-fade-in">
          <div className="flex items-center justify-between h-15 px-4 border-b border-zinc-200 bg-white">
            <img
              src="/header-logo copy.svg"
              alt="Changan"
              width={140}
              height={22}
              className="h-5 w-[140px] object-contain object-left"
            />
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-9 h-9 border border-zinc-200 text-zinc-700 hover:bg-zinc-100 transition-colors"
              aria-label="Закрыть меню"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
            <div className="pb-5 border-b border-zinc-200">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">
                Официальный дилер Changan
              </div>
              <div className="text-lg font-bold text-zinc-950 mb-3">
                Чанган Центр «Прагматика» Купчино
              </div>
              <div className="space-y-1.5 text-xs text-zinc-600">
                <div>г. Санкт-Петербург, ул. Малая Балканская, д. 57</div>
                <div className="tabular-nums text-zinc-500">Ежедневно: 09:00 – 21:00</div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleCatalogClick}
                className="w-full flex items-center justify-between py-3.5 px-4 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm text-zinc-950">Автомобили в наличии</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Более 60 авто с ЭПТС на складе</div>
                </div>
                <ArrowRight size={16} className="text-zinc-400" />
              </button>

              <button
                onClick={handleCTAClick}
                className="w-full flex items-center justify-between py-3.5 px-4 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm text-zinc-950">Кредит от 0,01% и Trade-in</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Выгода до 1 240 000 ₽ до конца года</div>
                </div>
                <ArrowRight size={16} className="text-zinc-400" />
              </button>

              <button
                type="button"
                onClick={toggleFestive}
                aria-pressed={festiveEnabled}
                className="w-full flex items-center justify-between py-3 px-4 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Snowflake
                    size={16}
                    className={festiveEnabled ? "text-orange-600" : "text-zinc-400"}
                  />
                  <span className="font-medium text-sm text-zinc-900">
                    Новогоднее оформление
                  </span>
                </div>
                <span className="text-xs font-semibold text-zinc-600">
                  {festiveEnabled ? "Вкл" : "Выкл"}
                </span>
              </button>
            </div>

            <div className="p-4 bg-zinc-50 border border-zinc-200">
              <div className="text-xs text-zinc-500 mb-1">
                Отдел продаж (ежедневно с 09:00 до 21:00):
              </div>
              <a
                href="tel:+78127608508"
                className="text-xl font-bold text-zinc-950 hover:text-orange-600 transition-colors block mb-1 tabular-nums"
              >
                +7 (812) 760-85-08
              </a>
              <div className="text-[11px] text-zinc-500">
                Прямая линия дилерского центра в Купчино
              </div>
            </div>

            <button
              onClick={handleCTAClick}
              className="w-full py-3.5 px-6 bg-zinc-950 hover:bg-orange-600 text-white font-bold text-sm tracking-wide transition-colors flex items-center justify-center gap-2"
            >
              <span>Получить персональное предложение</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
