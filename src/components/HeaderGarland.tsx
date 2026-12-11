import { useEffect, useMemo, useState } from "react";
import { useFestive } from "../context/FestiveContext";
import { generateGarlandLayout } from "../utils/festive";

/**
 * Slim architectural catenary garland that hangs cleanly beneath the bottom border
 * of the fixed header without obscuring content or intercepting pointer events.
 */
export default function HeaderGarland() {
  const { enabled, reducedMotion } = useFestive();
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window === "undefined" ? 1440 : window.innerWidth
  );

  useEffect(() => {
    if (!enabled) return;
    let timer: number | null = null;
    const onResize = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setViewportWidth(window.innerWidth);
      }, 150);
    };
    setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [enabled]);

  const layout = useMemo(() => generateGarlandLayout(viewportWidth), [viewportWidth]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      data-testid="header-garland"
      aria-hidden="true"
      className="absolute left-0 right-0 top-full pointer-events-none select-none overflow-x-clip overflow-y-visible"
      style={{ height: `${layout.height}px` }}
    >
      <svg
        width="100%"
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        preserveAspectRatio="none"
        className="block w-full h-full overflow-visible"
      >
        {/* Subtle dark cord draped in smooth catenary swags */}
        <g fill="none" stroke="#3f3f46" strokeWidth="1.25" strokeOpacity="0.65">
          {layout.swags.map((swag, idx) => (
            <path key={idx} d={swag.d} />
          ))}
        </g>

        {/* Miniature showroom bulbs hanging along the cord */}
        {layout.bulbs.map((bulb) => (
          <g
            key={bulb.id}
            transform={`translate(${bulb.x}, ${bulb.y}) rotate(${bulb.tiltDeg})`}
          >
            {/* Dark metallic bulb cap / socket */}
            <rect
              x="-1.6"
              y="-0.5"
              width="3.2"
              height="3.2"
              rx="0.7"
              fill="#27272a"
            />
            {/* Animated bulb halo + warm glass filament */}
            <g
              className={reducedMotion ? undefined : "festive-bulb-glow"}
              style={
                reducedMotion
                  ? undefined
                  : {
                      animationDelay: `${bulb.delaySec}s`,
                      animationDuration: `${bulb.durationSec}s`,
                    }
              }
            >
              {/* Soft outer ambient halo (no expensive SVG filter blur) */}
              <circle cx="0" cy="6.4" r="6.2" fill={bulb.glow} opacity="0.34" />
              <circle cx="0" cy="6.4" r="4.1" fill={bulb.glow} opacity="0.52" />
              {/* Teardrop glass bulb body */}
              <ellipse
                cx="0"
                cy="6.3"
                rx="2.35"
                ry="3.6"
                fill={bulb.color}
                stroke="rgba(24,24,27,0.18)"
                strokeWidth="0.45"
              />
              {/* Tiny specular highlight inside bulb */}
              <ellipse
                cx="-0.75"
                cy="5.2"
                rx="0.65"
                ry="1.25"
                fill="#ffffff"
                opacity="0.78"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
