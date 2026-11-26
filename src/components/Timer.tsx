import { useEffect, useState } from "react";

const CYCLE_MS = 6 * 24 * 60 * 60 * 1000; // 6 days in milliseconds
const STORAGE_KEY = "changan_promo_cycle_6d";

export default function Timer() {
  const getInitialTarget = () => {
    const now = Date.now();
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      let target = parseInt(stored, 10);
      if (target > now) return target;
      while (target <= now) {
        target += CYCLE_MS;
      }
      localStorage.setItem(STORAGE_KEY, String(target));
      return target;
    }
    const target = now + CYCLE_MS;
    localStorage.setItem(STORAGE_KEY, String(target));
    return target;
  };

  const [targetTime, setTargetTime] = useState(getInitialTarget);
  const [timeLeft, setTimeLeft] = useState(() => Math.max(0, targetTime - Date.now()));

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      let diff = targetTime - now;

      if (diff <= 0) {
        let nextTarget = targetTime;
        while (nextTarget <= now) {
          nextTarget += CYCLE_MS;
        }
        localStorage.setItem(STORAGE_KEY, String(nextTarget));
        setTargetTime(nextTarget);
        diff = nextTarget - now;
      }

      setTimeLeft(diff);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  const pad = (n: number) => String(n).padStart(2, "0");

  const units = [
    { value: pad(days), label: "дней", short: "дн" },
    { value: pad(hours), label: "часов", short: "ч" },
    { value: pad(minutes), label: "минут", short: "мин" },
    { value: pad(seconds), label: "секунд", short: "сек" },
  ];

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 max-w-full">
      {units.map(({ value, label, short }, i) => (
        <div key={label} className="flex items-center gap-1 sm:gap-2">
          <div className="flex flex-col items-center justify-center bg-white border border-zinc-200/90 rounded-md px-2 sm:px-3 py-1 sm:py-1.5 min-w-[42px] sm:min-w-[54px] shadow-2xs">
            <div className="text-lg sm:text-xl lg:text-2xl font-mono font-bold tabular-nums text-zinc-900 leading-tight tracking-tight">
              {value}
            </div>
            <div className="text-[9px] sm:text-[10px] text-zinc-500 font-medium uppercase tracking-wider mt-0.5 select-none">
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{short}</span>
            </div>
          </div>

          {i < units.length - 1 && (
            <span className="text-orange-500 font-bold text-sm sm:text-base select-none">:</span>
          )}
        </div>
      ))}
    </div>
  );
}
