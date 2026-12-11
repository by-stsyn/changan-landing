import { useFestive } from "../context/FestiveContext";

export default function Footer() {
  const { enabled: festiveEnabled, toggle: toggleFestive } = useFestive();

  return (
    <footer className="bg-zinc-50 text-zinc-600 border-t border-zinc-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex items-center gap-3.5 shrink-0">
            <img
              src="/header-logo copy.svg"
              alt="Changan"
              width={160}
              height={25}
              className="h-6 w-[155px] object-contain object-left shrink-0"
            />
            <div className="w-px h-7 bg-zinc-200 shrink-0" />
            <div>
              <div className="text-zinc-900 font-bold text-sm tracking-tight">
                Чанган Центр Прагматика Купчино
              </div>
              <div className="text-zinc-500 text-xs mt-0.5">
                Официальный дилер Changan в Санкт-Петербурге
              </div>
            </div>
          </div>

          <div className="text-center sm:text-right text-xs text-zinc-500 space-y-1">
            <div className="text-zinc-900 font-semibold">
              © 2026 Чанган Центр «Прагматика» Купчино
            </div>
            <div>г. Санкт-Петербург, ул. Малая Балканская, д. 57 · Ежедневно 9:00–21:00</div>
            <div>
              <a
                href="tel:+78127608508"
                className="text-zinc-900 hover:text-orange-600 font-bold transition-colors tabular-nums"
              >
                +7 (812) 760-85-08
              </a>
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1">
              <a
                href="/privacy-policy.pdf"
                className="text-zinc-500 hover:text-orange-600 underline underline-offset-4 transition-colors"
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent("open-privacy-modal"));
                }}
              >
                Политика конфиденциальности и обработки данных
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={toggleFestive}
                className="text-zinc-500 hover:text-orange-600 underline underline-offset-4 transition-colors cursor-pointer"
              >
                Новогоднее оформление: {festiveEnabled ? "вкл" : "выкл"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="price-disclaimer" className="border-t border-zinc-200/80 bg-zinc-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <p className="text-zinc-500 text-[11px] leading-relaxed">
            <sup className="text-orange-600 font-bold mr-1">1</sup>
            Цены указаны с учётом всех действующих выгод и носят информационный характер (не являются публичной офертой, ст. 437 ГК РФ). Итоговая стоимость автомобиля определяется в соответствии с условиями договора купли-продажи. Выгоды предоставляются при выполнении условий программ: приобретение в кредит в банках-партнёрах, оформление страховых продуктов, сдача автомобиля в трейд-ин (для Changan Hunter Plus — выгода по программе лизинга). Подробности и актуальное наличие уточняйте в отделе продаж по телефону{" "}
            <a
              href="tel:+78127608508"
              className="text-zinc-700 hover:text-orange-600 font-medium transition-colors tabular-nums"
            >
              +7 (812) 760-85-08
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
