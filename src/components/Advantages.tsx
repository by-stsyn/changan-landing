import {
  ShieldCheck,
  Car,
  Clock,
  Percent,
  Gift,
  Headset,
  Award,
} from "lucide-react";

const ITEMS = [
  {
    num: "01",
    tag: "Гарантия завода 5 лет",
    icon: ShieldCheck,
    title: "Официальный статус дилера",
    desc: "Прямые поставки от производителя Changan. Заводская гарантия 5 лет или 150 000 км, сертифицированный сервис и оригинальные запчасти.",
  },
  {
    num: "02",
    tag: "Склад в Санкт-Петербурге",
    icon: Car,
    title: "Более 60 автомобилей в наличии",
    desc: "Широкий выбор моделей и комплектаций на собственном складе. Автомобили с действующим ЭПТС готовы к выдаче в день обращения.",
  },
  {
    num: "03",
    tag: "Сделка от 2 часов",
    icon: Clock,
    title: "Выдача автомобиля за 1 день",
    desc: "Полный цикл от первого звонка до вручения ключей за один визит. Оформление страховки и постановка на учёт без очередей.",
  },
  {
    num: "04",
    tag: "Субсидия производителя",
    icon: Percent,
    title: "Кредитные программы от 0,01%",
    desc: "Специальные субсидированные ставки ведущих банков-партнёров. Экспресс-одобрение по двум документам за 15 минут.",
  },
  {
    num: "05",
    tag: "Сезонные привилегии",
    icon: Gift,
    title: "Комплект шин и подарки",
    desc: "Зимняя резина, защитные ковры, металлическая защита картера и дополнительное оснащение включены в актуальное спецпредложение.",
  },
  {
    num: "06",
    tag: "Сервисный консьерж",
    icon: Headset,
    title: "Персональное сопровождение",
    desc: "Выделенный менеджер на весь срок владения автомобилем, прямая связь с мастером-приёмщиком и приоритетная запись на сервис.",
  },
];

export default function Advantages() {
  return (
    <section className="py-14 sm:py-20 bg-white border-b border-zinc-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2.5">
            <Award className="w-4 h-4 text-orange-600 shrink-0" />
            <span>Стандарты Changan «Прагматика»</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-zinc-900 tracking-tight leading-tight mb-3">
            Преимущества официального{" "}
            <span className="font-semibold text-zinc-900">дилерского центра</span>
          </h2>

          <p className="text-zinc-500 text-sm sm:text-base leading-relaxed">
            Покупка нового автомобиля без посредников: прямые заводские условия,
            юридическая чистота и полное сервисное обслуживание в Санкт-Петербурге
          </p>
        </div>

        {/* 6 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {ITEMS.map(({ num, tag, icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-zinc-50/70 hover:bg-white rounded-lg border border-zinc-200/90 hover:border-zinc-300 p-5 sm:p-7 transition-all duration-200 hover:shadow-lg hover:shadow-zinc-900/5 relative group flex flex-col justify-between"
            >
              <div>
                {/* Top row: Icon + Number Index */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-md bg-white border border-zinc-200/90 flex items-center justify-center text-orange-600 group-hover:border-orange-500/40 transition-colors shadow-2xs">
                    <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-zinc-400 group-hover:text-orange-500 transition-colors tabular-nums">
                    {num}
                  </span>
                </div>

                {/* Subtitle tag */}
                <div className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider mb-1.5">
                  {tag}
                </div>

                {/* Card Title */}
                <h3 className="font-semibold text-zinc-900 text-base sm:text-lg mb-2 leading-snug tracking-tight">
                  {title}
                </h3>

                {/* Card Description */}
                <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                  {desc}
                </p>
              </div>

              {/* Bottom subtle hairline footer */}
              <div className="mt-5 pt-3.5 border-t border-zinc-200/60 flex items-center justify-between text-[11px] text-zinc-400">
                <span>Гарантировано договором</span>
                <span className="font-mono text-zinc-400 group-hover:text-orange-600 transition-colors">
                  Changan Official
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
