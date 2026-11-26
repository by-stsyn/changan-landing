import {
  Percent,
  CreditCard,
  RefreshCw,
  Car,
  ShieldCheck,
  Clock,
} from "lucide-react";
import Timer from "./Timer";
import LeadForm from "./LeadForm";

const BULLETS = [
  {
    icon: Percent,
    title: "Прямая выгода до 800 000 ₽",
    desc: "Суммарная привилегия дилера и дистрибьютора на весь модельный ряд Changan",
  },
  {
    icon: CreditCard,
    title: "Кредит от 0,01% годовых",
    desc: "Субсидированные банковские программы без обязательного первого взноса",
  },
  {
    icon: RefreshCw,
    title: "Субсидия по Trade-in до 300 000 ₽",
    desc: "Справедливая оценка вашего автомобиля с мгновенным зачётом в стоимость",
  },
  {
    icon: Car,
    title: "Более 60 автомобилей с ЭПТС",
    desc: "Весь склад в Санкт-Петербурге готов к выдаче в день оформления сделки",
  },
];

export default function Benefits() {
  return (
    <section className="py-14 sm:py-20 bg-white border-b border-zinc-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2.5">
                <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Персональные условия покупки</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-3">
                Получите максимальную{" "}
                <span className="font-semibold text-zinc-900">выгоду от дилера</span>
              </h2>
              <p className="text-zinc-500 text-sm sm:text-base leading-relaxed max-w-xl">
                Специальные квоты официального дилера Changan «Прагматика» Купчино действуют ограниченное время. Зафиксируйте условия без предоплаты.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {BULLETS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="p-4 rounded-lg bg-zinc-50/80 border border-zinc-200/90 flex items-start gap-3"
                >
                  <div className="w-9 h-9 bg-white border border-zinc-200/90 rounded-md flex items-center justify-center flex-shrink-0 text-orange-600 shadow-2xs">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-900 leading-snug mb-0.5">
                      {title}
                    </div>
                    <p className="text-zinc-500 text-xs leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Light-Theme Chronometer Housing */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5 bg-zinc-50 border border-zinc-200/90 rounded-lg px-4 sm:px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-700">
                <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                <span>До конца действия квот:</span>
              </div>
              <Timer />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-zinc-50/90 rounded-lg p-5 sm:p-7 border border-zinc-200/90 shadow-xs">
              <div className="text-zinc-900 font-bold text-lg tracking-tight mb-1">
                Расчёт персонального предложения
              </div>
              <div className="text-zinc-500 text-xs mb-5 leading-relaxed">
                Укажите контактный номер — менеджер подготовит прайс-лист с учётом всех действующих акций за 5 минут
              </div>
              <LeadForm formType="benefits" submitLabel="Получить расчёт выгоды" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
