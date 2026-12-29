import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';

export interface RibbonAnchorSpec {
  id: string;
  label: string;
  /** Optional short index shown beside junction ring on desktop (e.g. '01') */
  index?: string;
}

interface MeasuredPoint {
  id: string;
  label: string;
  index?: string;
  x: number;
  y: number;
  /** Normalized arc-length progress [0..1] along the rendered SVG path */
  progress: number;
}

interface ContinuousRibbonPathProps {
  containerRef: RefObject<HTMLElement | null>;
  anchors: readonly RibbonAnchorSpec[];
}

const MOBILE_GUTTER_X = 22;

function safeFinite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Generates a silky C1-continuous cubic Bézier SVG path through measured DOM anchors.
 * - On mobile (< 1024px): exits the circular avatar node cleanly, routes immediately
 *   into a dedicated left gutter (x = 22px) above the hero headline/metrics, and
 *   flows straight down the gutter so it never overlaps any text or controls.
 * - On desktop (≥ 1024px): sweeps through dynamically aligned nodes using smooth
 *   vertical-tangent cubic Bézier curves.
 */
function buildSmoothRibbonPath(
  points: MeasuredPoint[],
  xOffset = 0,
  isMobile = false,
): string {
  if (points.length < 2) return '';

  const shifted = points.map((p, idx) => ({
    x:
      isMobile && idx > 0
        ? safeFinite(MOBILE_GUTTER_X + xOffset)
        : safeFinite(p.x + xOffset),
    y: safeFinite(p.y),
  }));

  let d = `M ${shifted[0].x.toFixed(1)} ${shifted[0].y.toFixed(1)}`;

  for (let i = 0; i < shifted.length - 1; i++) {
    const curr = shifted[i];
    const next = shifted[i + 1];
    const dy = next.y - curr.y;
    const dx = next.x - curr.x;

    if (isMobile) {
      if (i === 0) {
        // Exit bottom of circular avatar and sweep horizontally straight into the
        // dedicated left gutter BEFORE descending past hero headline & metrics.
        const exitDrop = Math.min(Math.max(dy * 0.16, 46), 88);
        const turnY = safeFinite(curr.y + exitDrop);
        const cp1x = safeFinite(curr.x);
        const cp1y = safeFinite(curr.y + exitDrop * 0.72);
        const cp2x = safeFinite(next.x + Math.max(0, (curr.x - next.x) * 0.35));
        const cp2y = safeFinite(turnY - 8);
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${next.x.toFixed(1)} ${turnY.toFixed(1)}`;
        // Continue straight down the dedicated left gutter to node 01
        d += ` L ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
      } else {
        // Crisp straight dedicated gutter track with zero overlap
        d += ` L ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
      }
    } else {
      // Smooth cubic Bézier curve with balanced vertical tangents on desktop
      const handleY = safeFinite(dy * 0.48);
      const cp1x = safeFinite(curr.x + dx * 0.08);
      const cp1y = safeFinite(curr.y + handleY);
      const cp2x = safeFinite(next.x - dx * 0.08);
      const cp2y = safeFinite(next.y - handleY);
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
    }
  }

  return d;
}

/**
 * Finds the exact normalized arc-length [0..1] along `pathEl` closest to each node's y coordinate,
 * so each node illuminates at the precise moment the scroll-drawn white ribbon reaches it.
 */
function computeArcProgressForPoints(
  pathEl: SVGPathElement,
  pts: MeasuredPoint[],
): MeasuredPoint[] {
  let total = 0;
  try {
    total = safeFinite(pathEl.getTotalLength(), 0);
  } catch {
    return pts;
  }
  if (total <= 0) return pts;

  const samples = 240;
  const sampled: { len: number; x: number; y: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const len = (total * i) / samples;
    try {
      const p = pathEl.getPointAtLength(len);
      if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
        sampled.push({ len, x: p.x, y: p.y });
      }
    } catch {
      // Skip invalid sample
    }
  }
  if (sampled.length === 0) return pts;

  return pts.map((pt, idx) => {
    if (idx === 0) return { ...pt, progress: 0 };
    if (idx === pts.length - 1) return { ...pt, progress: 0.99 };

    let bestLen = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const s of sampled) {
      const dist = Math.hypot(s.x - pt.x, s.y - pt.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestLen = s.len;
      }
    }
    const normalized = Math.min(0.985, Math.max(0.015, safeFinite(bestLen / total, 0)));
    return { ...pt, progress: normalized };
  });
}

/**
 * Full-page continuous scroll-linked SVG ribbon originating at the Hero avatar node.
 * Routes cleanly down a dedicated left gutter on mobile (zero text overlap) and weaves
 * via smooth cubic Bézier curves across dynamically measured section nodes on desktop.
 */
export default function ContinuousRibbonPath({
  containerRef,
  anchors,
}: ContinuousRibbonPathProps) {
  const primaryPathRef = useRef<SVGPathElement>(null);
  const [svgSize, setSvgSize] = useState({ width: 1440, height: 3200 });
  const [points, setPoints] = useState<MeasuredPoint[]>([]);
  const [arcPoints, setArcPoints] = useState<MeasuredPoint[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [pulsePos, setPulsePos] = useState<{ x: number; y: number } | null>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 18%', 'end 82%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 155,
    damping: 28,
    mass: 0.24,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const measureAnchors = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const cRect = container.getBoundingClientRect();
    const width = Math.max(1, Math.round(safeFinite(cRect.width, 1)));
    const height = Math.max(1, Math.round(safeFinite(container.scrollHeight, cRect.height)));
    const mobile = width < 1024;
    setIsMobile(mobile);
    setSvgSize((prev) =>
      Math.abs(prev.width - width) > 1 || Math.abs(prev.height - height) > 1
        ? { width, height }
        : prev,
    );

    const raw: { id: string; label: string; index?: string; x: number; y: number }[] = [];
    for (const anchor of anchors) {
      const candidates = container.querySelectorAll<HTMLElement>(
        `[data-ribbon-anchor="${anchor.id}"]`,
      );
      let visibleRect: DOMRect | null = null;
      for (const candidate of candidates) {
        const rect = candidate.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          visibleRect = rect;
          break;
        }
      }
      if (!visibleRect) continue;
      const measuredX = safeFinite(visibleRect.left - cRect.left + visibleRect.width / 2);
      const measuredY = safeFinite(visibleRect.top - cRect.top + visibleRect.height / 2);
      raw.push({
        id: anchor.id,
        label: anchor.label,
        index: anchor.index,
        x: mobile && raw.length > 0 ? MOBILE_GUTTER_X : measuredX,
        y: measuredY,
      });
    }

    if (raw.length < 2) {
      setPoints([]);
      setArcPoints([]);
      return;
    }

    const minY = raw[0].y;
    const maxY = raw[raw.length - 1].y;
    const span = Math.max(1, safeFinite(maxY - minY, 1));

    const computed: MeasuredPoint[] = raw.map((pt, idx) => ({
      ...pt,
      progress:
        idx === 0
          ? 0
          : idx === raw.length - 1
            ? 0.99
            : Math.min(0.98, Math.max(0.02, safeFinite((pt.y - minY) / span, 0))),
    }));

    setPoints(computed);
  }, [containerRef, anchors]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureAnchors);
    };

    scheduleMeasure();
    const t1 = window.setTimeout(scheduleMeasure, 240);
    const t2 = window.setTimeout(scheduleMeasure, 900);

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(container);

    const mo = new MutationObserver(scheduleMeasure);
    mo.observe(container, { childList: true, subtree: true, attributes: false });

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('load', scheduleMeasure);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('load', scheduleMeasure);
    };
  }, [containerRef, measureAnchors]);

  const primaryD = buildSmoothRibbonPath(points, 0, isMobile);
  const navyOffsetD = buildSmoothRibbonPath(points, isMobile ? -4 : -14, isMobile);
  const navyMirrorD = buildSmoothRibbonPath(points, isMobile ? 4 : 12, isMobile);

  // Sync exact arc-length progress ratios once the SVG path renders
  useEffect(() => {
    const pathEl = primaryPathRef.current;
    if (!pathEl || !primaryD || points.length < 2) {
      setArcPoints(points);
      return;
    }
    setArcPoints(computeArcProgressForPoints(pathEl, points));
  }, [primaryD, points]);

  const syncPulseHead = useCallback(
    (progress: number) => {
      const safeP = Math.min(Math.max(safeFinite(progress, 0), 0), 1);
      setScrollRatio(safeP);

      const pathEl = primaryPathRef.current;
      if (!pathEl || !primaryD) {
        setPulsePos(null);
        return;
      }
      try {
        const total = safeFinite(pathEl.getTotalLength(), 0);
        if (total <= 0) return;
        const pt = pathEl.getPointAtLength(Math.max(0, Math.min(total, total * safeP)));
        if (Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          setPulsePos({ x: pt.x, y: pt.y });
        }
      } catch {
        // Ignore detached SVG measurement edge case
      }
    },
    [primaryD],
  );

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    syncPulseHead(latest);
  });

  useEffect(() => {
    syncPulseHead(smoothProgress.get());
  }, [primaryD, smoothProgress, syncPulseHead]);

  if (!primaryD || points.length < 2) {
    return null;
  }

  const displayPoints = arcPoints.length === points.length ? arcPoints : points;

  return (
    <svg
      aria-hidden="true"
      width={svgSize.width}
      height={svgSize.height}
      viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 left-0 z-[1] h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="ribbonNavyTrack" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#061B49" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#0C2C70" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#061B49" stopOpacity="0.96" />
        </linearGradient>

        <linearGradient id="ribbonWhiteFlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#DCE8FF" stopOpacity="1" />
        </linearGradient>

        <filter id="ribbonGlow" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Secondary Deep Navy Architectural Ribbon Track */}
      <path
        d={navyOffsetD}
        fill="none"
        stroke="url(#ribbonNavyTrack)"
        strokeWidth={isMobile ? 7 : 15}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.86"
      />

      {/* Counter-Weaving Secondary Deep Blue Fine Thread */}
      <path
        d={navyMirrorD}
        fill="none"
        stroke="#0C2C70"
        strokeWidth={isMobile ? 1.5 : 2.5}
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Dormant Pure White Guide Path */}
      <path
        d={primaryD}
        fill="none"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth={isMobile ? 2 : 3}
        strokeLinecap="round"
      />

      {/* Scroll-Illuminated Primary Pure White Continuous Ribbon */}
      <motion.path
        ref={primaryPathRef}
        d={primaryD}
        fill="none"
        stroke="url(#ribbonWhiteFlow)"
        strokeWidth={isMobile ? 2.75 : 4}
        strokeLinecap="round"
        filter="url(#ribbonGlow)"
        style={{
          pathLength: prefersReduced ? 1 : smoothProgress,
        }}
      />

      {/* Dynamically Aligned & Illuminated Junction Nodes */}
      {displayPoints.map((pt, idx) => {
        const isOrigin = idx === 0;
        const lit = prefersReduced || scrollRatio >= Math.max(0, pt.progress - 0.015);

        if (isOrigin) {
          return (
            <circle
              key={pt.id}
              cx={pt.x}
              cy={pt.y}
              r={isMobile ? 4 : 5}
              fill="#FFFFFF"
              opacity="0.92"
            />
          );
        }

        return (
          <g key={pt.id}>
            {/* Ambient Illumination Halo When Ribbon Reaches This Node */}
            {lit && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isMobile ? 13 : 22}
                fill="rgba(255, 255, 255, 0.14)"
                stroke="rgba(255, 255, 255, 0.34)"
                strokeWidth="1"
              />
            )}
            {/* Deep Blue Outer Node Ring */}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isMobile ? 8 : 13}
              fill={lit ? '#0C2C70' : '#061B49'}
              stroke={lit ? '#FFFFFF' : 'rgba(255,255,255,0.3)'}
              strokeWidth={lit ? 2.2 : 1.25}
              style={{
                transition: 'fill 240ms ease, stroke 240ms ease, stroke-width 240ms ease',
              }}
            />
            {/* Inner Pure White Beacon Core */}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={lit ? (isMobile ? 3.5 : 5.5) : isMobile ? 2 : 3}
              fill={lit ? '#FFFFFF' : 'rgba(255,255,255,0.38)'}
              style={{
                transition: 'fill 240ms ease, r 240ms ease',
              }}
            />
          </g>
        );
      })}

      {/* Traveling Luminous Beacon Riding the Leading Tip of the Ribbon */}
      {!prefersReduced && pulsePos && scrollRatio > 0.01 && scrollRatio < 0.995 && (
        <g transform={`translate(${pulsePos.x.toFixed(1)}, ${pulsePos.y.toFixed(1)})`}>
          <circle r={isMobile ? 9 : 13} fill="rgba(255,255,255,0.24)" />
          <circle
            r={isMobile ? 4 : 5.5}
            fill="#FFFFFF"
            stroke="#061B49"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}
