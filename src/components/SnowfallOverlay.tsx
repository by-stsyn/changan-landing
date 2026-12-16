import { useEffect, useRef } from "react";
import { useFestive } from "../context/FestiveContext";
import {
  createSnowflakes,
  getSnowflakeCount,
  stepSnowflakes,
  type SnowflakeParticle,
} from "../utils/festive";

/**
 * Pre-renders a crisp soft radial snowflake sprite with subtle glacier-blue rim
 * so falling snow reads unmistakably on both dark Hero and bright white sections.
 */
function buildDotSprite(size = 28): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return off;

  const c = size / 2;
  const grad = octx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.46, "rgba(240, 249, 255, 0.96)");
  grad.addColorStop(0.74, "rgba(125, 211, 252, 0.55)");
  grad.addColorStop(0.92, "rgba(56, 132, 204, 0.22)");
  grad.addColorStop(1, "rgba(56, 132, 204, 0)");

  octx.fillStyle = grad;
  octx.beginPath();
  octx.arc(c, c, c, 0, Math.PI * 2);
  octx.fill();

  return off;
}

/**
 * Pre-renders a delicate 6-branch dendritic snow crystal sprite with icy sky-blue contour
 * so crystals look festive and sharp over both dark Hero and white catalog surfaces.
 */
function buildCrystalSprite(size = 44): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return off;

  const c = size / 2;
  const r = c - 3;

  octx.translate(c, c);
  octx.lineCap = "round";

  const drawArms = (stroke: string, width: number) => {
    octx.strokeStyle = stroke;
    octx.lineWidth = width;
    octx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      octx.moveTo(0, 0);
      octx.lineTo(cos * r, sin * r);

      const bx = cos * r * 0.56;
      const by = sin * r * 0.56;
      const branchLen = r * 0.3;
      const a1 = a + Math.PI / 4;
      const a2 = a - Math.PI / 4;
      octx.moveTo(bx, by);
      octx.lineTo(bx + Math.cos(a1) * branchLen, by + Math.sin(a1) * branchLen);
      octx.moveTo(bx, by);
      octx.lineTo(bx + Math.cos(a2) * branchLen, by + Math.sin(a2) * branchLen);
    }
    octx.stroke();
  };

  // Glacier-blue edge contrast so crystal pops even on #ffffff cards
  drawArms("rgba(56, 132, 204, 0.55)", 2.9);
  drawArms("rgba(186, 230, 253, 0.9)", 1.9);
  drawArms("rgba(255, 255, 255, 1)", 1.15);

  return off;
}

export default function SnowfallOverlay() {
  const { enabled, reducedMotion } = useFestive();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dotSprite = buildDotSprite(28);
    const crystalSprite = buildCrystalSprite(44);
    const speedFactor = reducedMotion ? 0.55 : 1;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: SnowflakeParticle[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let isPaused = document.hidden;

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rawCount = getSnowflakeCount(width, false);
      const targetCount = reducedMotion ? Math.round(rawCount * 0.6) : rawCount;
      if (flakes.length !== targetCount) {
        flakes = createSnowflakes(targetCount, width, height);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.globalAlpha = f.opacity;

        if (f.kind === "crystal") {
          const drawSize = f.radius * 3.0;
          const half = drawSize / 2;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.drawImage(crystalSprite, -half, -half, drawSize, drawSize);
          ctx.restore();
        } else {
          const drawSize = f.radius * 3.1;
          const half = drawSize / 2;
          ctx.drawImage(dotSprite, f.x - half, f.y - half, drawSize, drawSize);
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (isPaused) return;
      const dt = ((now - lastTime) / 1000) * speedFactor;
      lastTime = now;
      elapsed += Math.min(Math.max(dt, 0), 0.05);

      stepSnowflakes(flakes, dt, width, height, elapsed);
      draw();
      rafId = window.requestAnimationFrame(tick);
    };

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(syncSize, 150);
    };

    const onVisibilityChange = () => {
      isPaused = document.hidden;
      if (isPaused) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncSize();
    draw();
    if (!isPaused) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="snowfall-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-[45] pointer-events-none select-none"
      style={{ touchAction: "none" }}
    />
  );
}
