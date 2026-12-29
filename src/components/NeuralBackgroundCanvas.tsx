import { useEffect, useRef } from 'react';

function safeFinite(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

/**
 * Calm atmospheric Deep Crimson + Navy depth wash behind the continuous
 * RibbonSpine so the SVG ribbon paths remain the single dominant focal motif.
 * Strictly NaN-guarded and prefers-reduced-motion compliant.
 */
export default function NeuralBackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 1;
    let height = 1;
    let scrollY = safeFinite(window.scrollY, 0);
    let pointerX = 0.5;
    let pointerY = 0.35;
    let smoothPx = 0.5;
    let smoothPy = 0.35;

    const resize = () => {
      width = Math.max(1, Math.floor(safeFinite(window.innerWidth, 1)));
      height = Math.max(1, Math.floor(safeFinite(window.innerHeight, 1)));
      const dpr = Math.min(Math.max(safeFinite(window.devicePixelRatio, 1), 1), 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const maxScroll = Math.max(
        safeFinite(document.documentElement.scrollHeight - height, 1),
        1,
      );
      const scrollNorm = Math.min(Math.max(safeFinite(scrollY / maxScroll, 0), 0), 1);

      smoothPx = prefersReduced ? pointerX : smoothPx + (pointerX - smoothPx) * 0.05;
      smoothPy = prefersReduced ? pointerY : smoothPy + (pointerY - smoothPy) * 0.05;

      // Ambient Deep Navy depth pool drifting gently with scroll
      const navyX = safeFinite(width * (0.82 - scrollNorm * 0.52), width * 0.5);
      const navyY = safeFinite(height * (0.24 + scrollNorm * 0.44), height * 0.35);
      const navyRadius = Math.max(width * 0.56, 300);

      const navyGrad = ctx.createRadialGradient(navyX, navyY, 16, navyX, navyY, navyRadius);
      navyGrad.addColorStop(0, 'rgba(6, 27, 73, 0.58)');
      navyGrad.addColorStop(0.55, 'rgba(6, 27, 73, 0.24)');
      navyGrad.addColorStop(1, 'rgba(6, 27, 73, 0)');
      ctx.fillStyle = navyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle pure-white atmospheric sheen following pointer gently
      const glowX = safeFinite(smoothPx * width, width * 0.5);
      const glowY = safeFinite(smoothPy * height, height * 0.35);
      const glowRadius = Math.max(width * 0.36, 220);

      const whiteGlow = ctx.createRadialGradient(glowX, glowY, 12, glowX, glowY, glowRadius);
      whiteGlow.addColorStop(0, 'rgba(255, 255, 255, 0.065)');
      whiteGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = whiteGlow;
      ctx.fillRect(0, 0, width, height);

      // Quiet bottom Deep Navy horizon grounding
      const horizonGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
      horizonGrad.addColorStop(0, 'rgba(6, 27, 73, 0)');
      horizonGrad.addColorStop(1, 'rgba(6, 27, 73, 0.32)');
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const onScroll = () => {
      scrollY = safeFinite(window.scrollY, 0);
      if (prefersReduced) drawFrame();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = safeFinite(e.clientX / Math.max(width, 1), 0.5);
      pointerY = safeFinite(e.clientY / Math.max(height, 1), 0.35);
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
    />
  );
}
