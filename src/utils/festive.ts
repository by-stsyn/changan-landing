export interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  kind: "dot" | "crystal";
  rotation: number;
  rotationSpeed: number;
}

export interface GarlandBulb {
  id: number;
  x: number;
  y: number;
  color: string;
  glow: string;
  tiltDeg: number;
  delaySec: number;
  durationSec: number;
}

export interface GarlandSwagPath {
  d: string;
}

export interface GarlandLayout {
  width: number;
  height: number;
  swags: GarlandSwagPath[];
  bulbs: GarlandBulb[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const FESTIVE_STORAGE_KEY = "changan-festive-enabled";

/**
 * Refined showroom holiday palette tailored to Changan's zinc-950 / white / orange aesthetic:
 * warm champagne gold, festive amber-orange, frosted ice blue, warm ivory, and subtle ruby.
 */
const GARLAND_PALETTE = [
  { color: "#fbbf24", glow: "rgba(251, 191, 36, 0.55)" }, // Warm champagne gold
  { color: "#fb923c", glow: "rgba(234, 88, 12, 0.52)" },  // Festive Changan amber
  { color: "#bae6fd", glow: "rgba(56, 189, 248, 0.50)" }, // Frosted winter ice
  { color: "#fef3c7", glow: "rgba(253, 224, 71, 0.48)" }, // Soft warm ivory
  { color: "#f87171", glow: "rgba(239, 68, 68, 0.45)" },  // Classic festive ruby
] as const;

/**
 * Mulberry32 deterministic PRNG for predictable, reproducible visual distributions.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Adaptive, lightweight snowflake budget based on viewport width and motion preferences.
 */
export function getSnowflakeCount(viewportWidth: number, reducedMotion: boolean): number {
  if (reducedMotion || viewportWidth <= 0) {
    return 0;
  }
  if (viewportWidth < 640) {
    return 32;
  }
  if (viewportWidth < 1024) {
    return 52;
  }
  return 76;
}

/**
 * Generates delicately layered snowflakes (soft flakes + ~28% crisp dendritic crystals)
 * with balanced size and opacity so snow reads clearly across dark Hero and white sections.
 */
export function createSnowflakes(
  count: number,
  width: number,
  height: number,
  seed = 20261231
): SnowflakeParticle[] {
  if (count <= 0 || width <= 0 || height <= 0) {
    return [];
  }

  const rand = createRng(seed);
  const flakes: SnowflakeParticle[] = [];

  for (let i = 0; i < count; i++) {
    const depth = rand(); // 0 = distant/small/slow, 1 = nearer/brighter
    const isCrystal = i % 7 === 0 || i % 7 === 3;
    const radius = isCrystal
      ? 4.0 + depth * 3.4
      : 2.0 + depth * 2.8;

    flakes.push({
      x: rand() * width,
      y: rand() * height,
      radius,
      speedY: 22 + depth * 38,
      driftAmp: 12 + rand() * 20,
      driftFreq: 0.35 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
      opacity: 0.48 + depth * 0.42,
      kind: isCrystal ? "crystal" : "dot",
      rotation: rand() * Math.PI * 2,
      rotationSpeed: (rand() - 0.5) * 0.65,
    });
  }

  return flakes;
}

/**
 * Advances snowflake positions smoothly using clamped delta time (prevents jumps on tab switch).
 */
export function stepSnowflakes(
  flakes: SnowflakeParticle[],
  rawDtSeconds: number,
  width: number,
  height: number,
  elapsedSeconds: number
): void {
  if (width <= 0 || height <= 0) return;

  const dt = Math.min(Math.max(rawDtSeconds, 0), 0.05);
  const margin = 12;

  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.speedY * dt;
    f.x += Math.sin(elapsedSeconds * f.driftFreq + f.phase) * f.driftAmp * dt;
    f.rotation += f.rotationSpeed * dt;

    if (f.y > height + margin) {
      f.y = -margin;
      // Keep horizontal distribution varied without calling Math.random in hot loop
      f.x = ((f.x + width * 0.37) % width + width) % width;
    }

    if (f.x < -margin) {
      f.x = width + margin;
    } else if (f.x > width + margin) {
      f.x = -margin;
    }
  }
}

/**
 * Computes a refined catenary-draped garland SVG geometry tailored to the current viewport width.
 * Stays slim (<= 22px tall) so it decorates the header edge without intruding on page content.
 */
export function generateGarlandLayout(viewportWidth: number): GarlandLayout {
  const safeWidth = Math.max(320, Math.round(viewportWidth));
  const isCompact = safeWidth < 640;
  const height = isCompact ? 16 : 23;
  const sagDepth = isCompact ? 6.5 : 11.5;

  const targetSwagSpan = isCompact ? 150 : 220;
  const swagCount = Math.max(2, Math.round(safeWidth / targetSwagSpan));
  const swagWidth = safeWidth / swagCount;
  const bulbsPerSwag = isCompact ? 4 : 5;

  const swags: GarlandSwagPath[] = [];
  const bulbs: GarlandBulb[] = [];
  let bulbId = 0;

  for (let s = 0; s < swagCount; s++) {
    const x0 = s * swagWidth;
    const x2 = (s + 1) * swagWidth;
    const cx = (x0 + x2) / 2;
    // Quadratic Bézier control point at y = 2 * sagDepth produces apex y = sagDepth at t = 0.5
    const cy = sagDepth * 2;

    swags.push({
      d: `M ${x0.toFixed(1)} 0.5 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} 0.5`,
    });

    for (let b = 0; b < bulbsPerSwag; b++) {
      const t = (b + 0.5) / bulbsPerSwag;
      const omt = 1 - t;
      // Point on quadratic Bézier from (x0, 0.5) via (cx, cy) to (x2, 0.5)
      const x = omt * omt * x0 + 2 * omt * t * cx + t * t * x2;
      const y = omt * omt * 0.5 + 2 * omt * t * cy + t * t * 0.5;
      // Tangent derivative for gentle natural bulb tilt along the cord
      const dx = 2 * omt * (cx - x0) + 2 * t * (x2 - cx);
      const dy = 2 * omt * (cy - 0.5) + 2 * t * (0.5 - cy);
      const slopeDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const tiltDeg = Math.max(-14, Math.min(14, slopeDeg * 0.45));

      const swatch = GARLAND_PALETTE[bulbId % GARLAND_PALETTE.length];
      bulbs.push({
        id: bulbId,
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        color: swatch.color,
        glow: swatch.glow,
        tiltDeg: Number(tiltDeg.toFixed(1)),
        delaySec: Number(((bulbId * 0.55) % 4.2).toFixed(2)),
        durationSec: Number((3.4 + (bulbId % 4) * 0.55).toFixed(2)),
      });
      bulbId += 1;
    }
  }

  return {
    width: safeWidth,
    height,
    swags,
    bulbs,
  };
}

export function getFestivePreference(storage: StorageLike | null): boolean {
  if (!storage) return true;
  try {
    const raw = storage.getItem(FESTIVE_STORAGE_KEY);
    if (raw === "false") return false;
    return true;
  } catch {
    return true;
  }
}

export function setFestivePreference(storage: StorageLike | null, enabled: boolean): void {
  if (!storage) return;
  try {
    storage.setItem(FESTIVE_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
