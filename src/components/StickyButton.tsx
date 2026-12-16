import { useEffect, useState } from "react";
import { Phone, ArrowRight } from "lucide-react";
import SnowCap from "./SnowCap";

interface StickyButtonProps {
  onClick: () => void;
}

export default function StickyButton({ onClick }: StickyButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 450);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-4 right-4 z-40 flex items-center gap-2 transition-all duration-200 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <a
        href="tel:+78127608508"
        className="w-11 h-11 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-md shadow-lg flex items-center justify-center transition-colors duration-150"
        aria-label="Позвонить в отдел продаж"
      >
        <Phone size={18} className="text-orange-600" />
      </a>

      <button
        onClick={onClick}
        className="relative h-11 bg-orange-600 hover:bg-orange-500 text-white font-semibold px-4 rounded-md shadow-lg transition-all duration-150 text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 group"
      >
        <SnowCap variant="button" />
        <span>Получить предложение</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
      </button>
    </div>
  );
}
