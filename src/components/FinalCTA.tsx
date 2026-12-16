import { MapPin, Phone, Clock, ShieldCheck } from "lucide-react";
import LeadForm from "./LeadForm";
import Contacts, { YandexMapEmbed } from "./Contacts";
import SnowCap from "./SnowCap";

export { YandexMapEmbed };

export default function FinalCTA() {
  return (
    <section id="contacts" className="py-14 sm:py-20 bg-white border-t border-zinc-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 1. Light-Theme Personal Offer & Lead Form Card */}
        <div className="bg-zinc-50 border border-zinc-200/90 rounded-lg p-5 sm:p-8 lg:p-10 shadow-xs">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
                  <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>Официальный дилер в Санкт-Петербурге</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-3">
                  Получите персональное{" "}
                  <span className="font-semibold text-orange-600">ценовое предложение</span>
                </h2>
                <p className="text-zinc-600 text-sm sm:text-base leading-relaxed max-w-xl">
                  Оставьте заявку — старший менеджер отдела продаж свяжется с вами за 5 минут, подтвердит наличие автомобиля и зафиксирует финальную цену с подарками.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-3.5 pt-1">
                <div className="p-3.5 rounded-lg bg-white border border-zinc-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-orange-600 text-xs font-semibold mb-1">
                    <MapPin size={14} className="shrink-0" />
                    <span>Адрес салона</span>
                  </div>
                  <div className="text-zinc-900 text-xs sm:text-sm font-medium leading-snug">
                    г. СПб, ул. Малая Балканская, д. 57
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-zinc-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-orange-600 text-xs font-semibold mb-1">
                    <Phone size={14} className="shrink-0" />
                    <span>Отдел продаж</span>
                  </div>
                  <a
                    href="tel:+78127608508"
                    className="text-zinc-900 hover:text-orange-600 text-xs sm:text-sm font-bold transition-colors tabular-nums"
                  >
                    +7 (812) 760-85-08
                  </a>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-zinc-200/90 shadow-2xs">
                  <div className="flex items-center gap-2 text-orange-600 text-xs font-semibold mb-1">
                    <Clock size={14} className="shrink-0" />
                    <span>Режим работы</span>
                  </div>
                  <div className="text-zinc-900 text-xs sm:text-sm font-medium tabular-nums">
                    Ежедневно: 9:00 — 21:00
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative bg-white border border-zinc-200/90 rounded-lg p-5 sm:p-7 shadow-sm">
                <SnowCap variant="card" />
                <div className="text-zinc-900 font-bold text-base sm:text-lg tracking-tight mb-1">
                  Запрос дилерского предложения
                </div>
                <div className="text-zinc-500 text-xs mb-5">
                  Фиксация цены и резерв автомобиля без предоплаты
                </div>
                <LeadForm
                  formType="final_cta"
                  submitLabel="Получить персональное предложение"
                  extraFields={{
                    "Предложение": "Персональное ценовое предложение и резерв со склада",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Dealership Contacts & Direct Yandex Maps JS API 2.1 Section */}
        <Contacts />
      </div>
    </section>
  );
}
