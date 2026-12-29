import { useEffect, useRef } from 'react';

interface NeuralNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  radius: number;
  isBlue: boolean;
}

function safeFinite(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

/**
 * Lightweight, scroll-reactive neural lattice canvas rendered softly behind
 * the Deep Crimson Nepal Flag canvas. All geometry and velocities are
 * strictly guarded against NaN values and respect prefers-reduced-motion.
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
    let pointerY = 0.5;
    const nodes: NeuralNode[] = [];

    const resize = () => {
      const rectW = safeFinite(window.innerWidth, 1);
      const rectH = safeFinite(window.innerHeight, 1);
      width = Math.max(1, Math.floor(rectW));
      height = Math.max(1, Math.floor(rectH));
      const dpr = Math.min(Math.max(safeFinite(window.devicePixelRatio, 1), 1), 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 22 : 40;
      nodes.length = 0;
      for (let i = 0; i < targetCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.2,
          depth: 0.4 + Math.random() * 0.8,
          radius: 1.5 + Math.random() * 2.1,
          isBlue: i % 3 === 0,
        });
      }
    };

    const drawBackdropGeometry = (scrollNorm: number) => {
      // Subtle Nepal Flag inspired double-pennant architectural planes in Deep Blue & White hairlines
      const shiftA = safeFinite(scrollNorm * -90, 0);
      const shiftB = safeFinite(scrollNorm * 70, 0);

      // Deep Blue ambient depth mass on right edge
      const blueGrad = ctx.createRadialGradient(
        width * 0.86,
        height * 0.26 + shiftA * 0.4,
        20,
        width * 0.86,
        height * 0.26 + shiftA * 0.4,
        Math.max(width * 0.52, 260),
      );
      blueGrad.addColorStop(0, 'rgba(6, 27, 73, 0.56)');
      blueGrad.addColorStop(0.6, 'rgba(6, 27, 73, 0.22)');
      blueGrad.addColorStop(1, 'rgba(6, 27, 73, 0)');
      ctx.fillStyle = blueGrad;
      ctx.fillRect(0, 0, width, height);

      // Crisp subtle white angular geometric lines echoing Nepalese banner proportions
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width * 0.52, -40 + shiftA);
      ctx.lineTo(width * 1.04, height * 0.44 + shiftA);
      ctx.lineTo(width * 0.58, height * 0.5 + shiftA);
      ctx.lineTo(width * 1.04, height * 0.96 + shiftA);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(6, 27, 73, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, height * 0.72 + shiftB * 0.3);
      ctx.lineTo(width * 0.46, height * 0.2 + shiftB * 0.3);
      ctx.lineTo(width * 0.34, height * 0.85 + shiftB * 0.3);
      ctx.stroke();
      ctx.restore();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxScroll = Math.max(
        safeFinite(document.documentElement.scrollHeight - height, 1),
        1,
      );
      const scrollNorm = Math.min(Math.max(safeFinite(scrollY / maxScroll, 0), 0), 1);

      drawBackdropGeometry(scrollNorm);

      const maxDist = width < 640 ? 115 : 165;
      const px = safeFinite(pointerX * width, width * 0.5);
      const py = safeFinite(pointerY * height, height * 0.5);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x = safeFinite(n.x + n.vx * n.depth, 0);
          n.y = safeFinite(n.y + n.vy * n.depth, 0);
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw translucent neural layer filaments
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = safeFinite(a.y - scrollNorm * 140 * a.depth, a.y);
        const ax = safeFinite(a.x + (px - width * 0.5) * 0.02 * a.depth, a.x);

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = safeFinite(b.y - scrollNorm * 140 * b.depth, b.y);
          const bx = safeFinite(b.x + (px - width * 0.5) * 0.02 * b.depth, b.x);
          const dx = ax - bx;
          const dy = ay - by;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (Number.isFinite(dist) && dist < maxDist) {
            const alpha = safeFinite((1 - dist / maxDist) * 0.2, 0);
            ctx.strokeStyle =
              a.isBlue || b.isBlue
                ? `rgba(6, 27, 73, ${Math.min(0.45, alpha * 1.9).toFixed(3)})`
                : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        // Subtle pointer proximity link
        const pDx = ax - px;
        const pDy = ay - py;
        const pDist = Math.sqrt(pDx * pDx + pDy * pDy);
        if (Number.isFinite(pDist) && pDist < maxDist * 1.1) {
          const alpha = safeFinite((1 - pDist / (maxDist * 1.1)) * 0.28, 0);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }

      // Draw crisp neural nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ny = safeFinite(n.y - scrollNorm * 140 * n.depth, n.y);
        const nx = safeFinite(n.x + (px - width * 0.5) * 0.02 * n.depth, n.x);
        ctx.fillStyle = n.isBlue ? 'rgba(6, 27, 73, 0.72)' : 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(nx, ny, safeFinite(n.radius, 2), 0, Math.PI * 2);
        ctx.fill();
      }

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
      pointerY = safeFinite(e.clientY / Math.max(height, 1), 0.5);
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
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
