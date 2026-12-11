import { useEffect, useRef } from "react";
import { useFestive } from "../context/FestiveContext";
import {
  createSnowflakes,
  getSnowflakeCount,
  stepSnowflakes,
  type SnowflakeParticle,
} from "../utils/festive";

/**
 * Draws a crisp, airy 6-point winter crystal with subtle cool-slate edge
 * so flakes read delicately over both dark Hero and bright white Catalog surfaces.
 */
function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = "round";

  // Whisper-subtle glacier contour so crystal remains gently visible on white backgrounds
  ctx.strokeStyle = `rgba(148, 178, 208, ${(opacity * 0.42).toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * radius;
    const dy = Math.sin(angle) * radius;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();

  // Crisp snow-white core
  ctx.strokeStyle = `rgba(255, 255, 255, ${opacity.toFixed(3)})`;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.restore();
}

export default function SnowfallOverlay() {
  const { enabled, reducedMotion } = useFestive();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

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

      const targetCount = getSnowflakeCount(width, false);
      if (flakes.length !== targetCount) {
        flakes = createSnowflakes(targetCount, width, height);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (f.kind === "crystal") {
          drawCrystal(ctx, f.x, f.y, f.radius, f.rotation, f.opacity);
        } else {
          // Soft translucent frost halo (keeps flakes lightly readable over white sections)
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius + 0.55, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(148, 178, 208, ${(f.opacity * 0.28).toFixed(3)})`;
          ctx.fill();

          // Bright icy-white center
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      if (isPaused) return;
      const dt = (now - lastTime) / 1000;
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

  if (!enabled || reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="snowfall-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none select-none"
      style={{ touchAction: "none" }}
    />
  );
}
