import { useId } from "react";
import { useFestive } from "../context/FestiveContext";

interface SnowCapProps {
  /** "button" fits sleekly on CTA buttons; "card" fits wider form or timer blocks */
  variant?: "button" | "card";
  className?: string;
}

/**
 * Ultra-lightweight static SVG snowdrift perched on the upper rim of CTA buttons
 * or spotlight cards when Festive Mode is active. Zero animations, zero pointer events.
 */
export default function SnowCap({ variant = "button", className = "" }: SnowCapProps) {
  const { enabled } = useFestive();
  const uid = useId();

  if (!enabled) {
    return null;
  }

  const gradId = `snowcap-grad-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (variant === "card") {
    return (
      <div
        data-testid="snowcap-card"
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[11px] left-2 right-2 h-[22px] z-20 ${className}`}
      >
        <svg
          viewBox="0 0 400 24"
          preserveAspectRatio="none"
          className="block w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="52%" stopColor="#e8f5ff" />
              <stop offset="100%" stopColor="#a5d8fc" />
            </linearGradient>
          </defs>
          {/* Soft cool shadow onto card top */}
          <path
            d="M 4 11 C 26 2, 58 1, 86 6.5 C 118 11.5, 146 1.5, 184 5.5 C 216 9, 250 1, 286 5.5 C 322 10, 362 2, 396 11 C 384 15, 368 12, 356 17 C 350 19.5, 345 12, 332 13.5 C 304 16, 272 11, 240 13.5 C 228 14.5, 222 19, 217 19.5 C 212 19, 206 13, 192 13 C 168 14, 142 12, 118 14 C 92 15, 68 10, 44 13.5 C 32 15, 26 19, 22 19 C 18 18, 12 12, 4 11 Z"
            fill="rgba(51, 90, 138, 0.2)"
            transform="translate(0, 1.8)"
          />
          {/* Sculpted snowbank crest with small natural icicle drips */}
          <path
            d="M 2 10 C 24 1.5, 58 0.5, 88 5.8 C 118 10.5, 146 0.8, 186 4.5 C 218 8, 252 0.5, 288 4.5 C 324 9, 362 1.5, 398 10 C 386 14, 370 11, 358 16.5 C 352 19, 347 11.5, 334 12.8 C 306 15.2, 274 10.5, 242 12.8 C 229 13.8, 223 18.8, 218 19.2 C 213 18.8, 207 12.5, 193 12.2 C 169 13.5, 142 11, 118 13.2 C 92 14.5, 68 9.2, 44 12.8 C 32 14, 27 18.6, 22.5 18.6 C 18.5 17.5, 12 11.5, 2 10 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(96, 152, 208, 0.65)"
            strokeWidth="0.95"
          />
          {/* Specular snow crest */}
          <path
            d="M 18 6.5 C 42 2, 68 2.6, 86 5.6 M 156 3.8 C 176 2, 198 3.4, 214 5.4 M 266 2.6 C 288 2, 314 4.6, 336 6.5"
            fill="none"
            stroke="rgba(255, 255, 255, 0.96)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      data-testid="snowcap-button"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -top-[9px] left-1.5 right-1.5 h-[19px] z-20 ${className}`}
    >
      <svg
        viewBox="0 0 240 22"
        preserveAspectRatio="none"
        className="block w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="52%" stopColor="#e8f5ff" />
            <stop offset="100%" stopColor="#a5d8fc" />
          </linearGradient>
        </defs>
        {/* Soft drop shadow on button top */}
        <path
          d="M 3 9.5 C 22 2, 54 1, 82 6 C 102 9.5, 134 1.8, 166 4.5 C 194 6.8, 218 2.5, 237 9.5 C 228 13, 216 11, 208 16.5 C 204 18, 200 11, 188 12 C 166 14, 142 9.5, 118 12 C 94 14, 68 9.5, 44 12 C 36 12.8, 31 17, 27 17 C 23 16.5, 16 11, 3 9.5 Z"
          fill="rgba(15, 23, 42, 0.22)"
          transform="translate(0, 1.6)"
        />
        {/* Sculpted snow crest + tiny icy drips on button lip */}
        <path
          d="M 2 8.5 C 20 1.4, 54 0.5, 82 5.4 C 104 9, 134 1.5, 166 3.8 C 194 5.8, 218 2, 238 8.5 C 229 12, 217 10, 209 15.8 C 205 17.5, 201 10.2, 188 11.2 C 166 13.2, 142 9, 118 11.2 C 94 13, 68 8.8, 44 11.2 C 36 12, 31.5 16.4, 27.5 16.4 C 23.5 15.8, 15 10.2, 2 8.5 Z"
          fill={`url(#${gradId})`}
          stroke="rgba(96, 152, 208, 0.72)"
          strokeWidth="0.9"
        />
        <ellipse cx="182" cy="8.2" rx="9" ry="1.8" fill="#ffffff" opacity="0.9" />
        <ellipse cx="48" cy="7.5" rx="10" ry="1.8" fill="#ffffff" opacity="0.88" />
      </svg>
    </div>
  );
}

/**
 * Full snowbank crest & hanging translucent faceted crystal icicles for catalog car cards.
 * Pure static SVG — zero animations, zero runtime CPU cost across dozens of cards.
 */
export function CardIcicles() {
  const { enabled } = useFestive();
  const uid = useId();

  if (!enabled) {
    return null;
  }

  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const snowId = `card-snow-${safeId}`;
  const iceId = `card-ice-${safeId}`;
  const iceBotId = `card-icebot-${safeId}`;

  return (
    <>
      {/* Top snowbank + faceted crystal icicles hanging over upper card lip */}
      <div
        data-testid="card-icicles-top"
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-[10px] left-0 right-0 h-[36px] z-20"
      >
        <svg
          viewBox="0 0 360 40"
          preserveAspectRatio="none"
          className="block w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id={snowId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="56%" stopColor="#eaf6ff" />
              <stop offset="100%" stopColor="#b5defc" />
            </linearGradient>
            <linearGradient id={iceId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.96" />
              <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.68" />
            </linearGradient>
          </defs>

          {/* Faceted translucent hanging crystal icicles */}
          <path
            d="M 10 12 L 15 31 L 20 12 Z
               M 26 11 L 29.5 22 L 33 11 Z
               M 52 12 L 56.5 27 L 61 12 Z
               M 86 11 L 89 19 L 92 11 Z
               M 122 12 L 127.5 34 L 133 12 Z
               M 142 11 L 145 21 L 148 11 Z
               M 178 12 L 183 28 L 188 12 Z
               M 218 11 L 222.5 24 L 227 11 Z
               M 250 12 L 256 36 L 262 12 Z
               M 272 11 L 275 20 L 278 11 Z
               M 308 12 L 312.5 29 L 317 12 Z
               M 334 12 L 339.5 33 L 345 12 Z"
            fill={`url(#${iceId})`}
            stroke="rgba(96, 165, 220, 0.72)"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />

          {/* Crisp specular frost highlights down the left facet of larger icicles */}
          <path
            d="M 13 13 L 15 28 M 55 13 L 56.5 24 M 125.5 13 L 127.5 31 M 181.5 13 L 183 25 M 254 13 L 256 33 M 311 13 L 312.5 26 M 337.5 13 L 339.5 30"
            stroke="#ffffff"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.9"
          />

          {/* Sculpted top snowdrift covering upper card lip */}
          <path
            d="M 1 11 C 22 2, 54 1, 86 6.5 C 118 11, 146 1.5, 184 5 C 216 8, 250 1, 288 5 C 320 9, 344 3, 359 11 C 350 15, 336 12, 322 14 C 296 16.5, 268 11.5, 240 13.8 C 210 16, 178 11.5, 146 13.8 C 112 16, 78 11, 46 14 C 26 15.5, 12 13, 1 11 Z"
            fill="rgba(51, 90, 138, 0.22)"
            transform="translate(0, 1.5)"
          />
          <path
            d="M 0 10 C 22 1.5, 54 0.5, 86 5.8 C 118 10.2, 146 0.8, 184 4.2 C 216 7.5, 250 0.5, 288 4.2 C 320 8.5, 344 2.5, 360 10 C 351 14, 336 11, 322 13 C 296 15.5, 268 10.5, 240 12.8 C 210 15, 178 10.5, 146 12.8 C 112 15, 78 10, 46 13 C 25 14.5, 11 12, 0 10 Z"
            fill={`url(#${snowId})`}
            stroke="rgba(96, 152, 208, 0.72)"
            strokeWidth="0.9"
          />
          <path
            d="M 16 6.5 C 38 2.2, 62 2.8, 80 5.5 M 148 3.6 C 168 2, 192 3.2, 208 5.2 M 266 2.8 C 288 2.2, 312 4.5, 332 6.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Bottom crystal icicles hanging smoothly beneath the bottom edge of the car card */}
      <div
        data-testid="card-icicles-bottom"
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-[19px] left-2 right-2 h-[20px] z-20"
      >
        <svg
          viewBox="0 0 340 22"
          preserveAspectRatio="none"
          className="block w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id={iceBotId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.62" />
            </linearGradient>
          </defs>
          {/* Thin frost rim along card bottom edge */}
          <rect
            x="0"
            y="0"
            width="340"
            height="3"
            rx="1.5"
            fill="#e0f2fe"
            opacity="0.88"
          />
          {/* Multi-length crystal icicles hanging cleanly below card */}
          <path
            d="M 14 2 L 19 19 L 24 2 Z
               M 36 2 L 39.5 11 L 43 2 Z
               M 72 2 L 77 16 L 82 2 Z
               M 118 2 L 122 12 L 126 2 Z
               M 164 2 L 169.5 20 L 175 2 Z
               M 206 2 L 210 13 L 214 2 Z
               M 248 2 L 253.5 18 L 259 2 Z
               M 294 2 L 297.5 11 L 301 2 Z
               M 316 2 L 321 17 L 326 2 Z"
            fill={`url(#${iceBotId})`}
            stroke="rgba(96, 165, 220, 0.72)"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
          <path
            d="M 17.5 3 L 19 16 M 75.5 3 L 77 14 M 168 3 L 169.5 17 M 252 3 L 253.5 15 M 319.5 3 L 321 15"
            stroke="#ffffff"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.92"
          />
        </svg>
      </div>
    </>
  );
}
