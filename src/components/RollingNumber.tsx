import React from "react";

interface RollingNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function RollingNumber({
  value,
  prefix = "",
  suffix = "\u00A0₽",
  className = "",
}: RollingNumberProps) {
  const safeVal = Math.max(0, Math.round(Number(value) || 0));
  const formattedDigits = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(safeVal);

  const chars = Array.from(formattedDigits);
  const fullLabel = `${prefix}${formattedDigits}${suffix}`;

  return (
    <span
      className={`inline-flex items-baseline tabular-nums select-none ${className}`}
      aria-label={fullLabel}
      title={fullLabel}
    >
      {prefix && <span className=" whitespace-pre">{prefix}</span>}
      <span className="inline-flex items-baseline" aria-hidden="true">
        {chars.map((char, index) => {
          const isDigit = char >= "0" && char <= "9";
          if (!isDigit) {
            return (
              <span key={`sep-${index}`} className="inline-block w-[0.28em]">
                {"\u00A0"}
              </span>
            );
          }

          const digitValue = parseInt(char, 10);
          // Keyed from right-to-left place value (units, tens, hundreds...) so digit columns roll smoothly even when length changes
          const placeValue = chars.length - index;

          return (
            <span
              key={`place-${placeValue}`}
              className="relative inline-block overflow-hidden h-[1.08em] leading-[1.08em] align-baseline"
            >
              {/* Invisible placeholder digit to preserve exact character width and baseline */}
              <span className="invisible inline-block select-none">8</span>
              <span
                className="
                  absolute left-0 top-0 flex flex-col w-full text-center
                  transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                  will-change-transform
                "
                style={{
                  transform: `translateY(-${digitValue * 10}%)`,
                }}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="h-[1.08em] leading-[1.08em] flex items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      {suffix && <span className="whitespace-pre">{suffix}</span>}
    </span>
  );
}
