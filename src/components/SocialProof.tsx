import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

const MESSAGES = [
  "Иван из Санкт-Петербурга оставил заявку на Changan CS55 Plus",
  "Анна из Купчино забронировала Changan UNI-S",
  "Сергей из Московского р-на зафиксировал условия на CS35 Plus",
  "Ольга из Пушкина запросила расчёт по Changan Lamore",
  "Дмитрий оформил бронь на Changan UNI-V",
  "Марина получила персональное предложение по Trade-in",
  "Артём из Санкт-Петербурга оставил заявку на Changan CS75 Plus",
  "Виктория из Приморского района забронировала Changan UNI-K",
  "Никита из Невского района запросил расчёт кредита на CS55 Plus",
  "Полина из Купчино забронировала Changan UNI-T",
];

export default function SocialProof() {
  const [notification, setNotification] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let currentIndex = 0;

    const show = () => {
      setNotification(MESSAGES[currentIndex % MESSAGES.length]);
      currentIndex += 1;
      setVisible(true);
      setTimeout(() => setVisible(false), 4000);
    };

    const initialTimer = setTimeout(show, 18000);
    const interval = setInterval(show, 90000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="hidden sm:block fixed bottom-4 left-4 z-40 pointer-events-none">
      <div
        className={`max-w-xs bg-white/95 backdrop-blur-md text-zinc-900 rounded-md shadow-xl border border-zinc-200 p-3 transition-all duration-300 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 bg-orange-50 border border-orange-200 rounded flex items-center justify-center flex-shrink-0 mt-0.5 text-orange-600">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-zinc-800 text-xs leading-snug">{notification}</div>
            <div className="text-orange-600 text-[11px] font-medium mt-0.5">
              Отдел продаж «Прагматика» · только что
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
