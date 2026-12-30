import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';

export interface RibbonSectionRefs {
  heroRef: RefObject<HTMLElement | null>;
  techStackRef: RefObject<HTMLElement | null>;
  outcomesRef: RefObject<HTMLElement | null>;
  projectsRef: RefObject<HTMLElement | null>;
  aboutContactRef: RefObject<HTMLElement | null>;
}

interface CornerMilestone {
  id: string;
  x: number;
  y: number;
  progress: number;
}

interface WeaveSnapshot {
  width: number;
  height: number;
  isMobile: boolean;
  pathD: string;
  milestones: CornerMilestone[];
}

interface ContinuousRibbonPathProps {
  containerRef: RefObject<HTMLElement | null>;
  sectionRefs?: RibbonSectionRefs;
}

function safeNum(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, safeNum(val, min)));
}

function fmt(val: number): string {
  return safeNum(val).toFixed(1);
}

/**
 * Full-width alternating HORIZONTAL ZIG-ZAG WEAVE across ~84–92% of the viewport,
 * with smooth rounded 90-degree Q-corners dynamically scaled on Y to real sections:
 *   1. Hero: LEFT -> RIGHT (curving cleanly around #hero-avatar)
 *   2. Stats / Key Outcomes: RIGHT -> LEFT
 *   3. Featured Projects: LEFT -> RIGHT
 *   4. About Navaraj: RIGHT -> LEFT
 *   5. Contact: LEFT -> RIGHT
 */
function buildHorizontalZigZag(container: HTMLElement): WeaveSnapshot {
  const cRect = container.getBoundingClientRect();
  const width = Math.max(1, Math.round(safeNum(cRect.width, 1)));
  const height = Math.max(1, Math.round(safeNum(container.scrollHeight, cRect.height)));
  const isMobile = width < 768;

  // Match example proportions: inner sweeps at 8%..92%, outer return legs at 4%..96%
  const leftInner = width * 0.08;
  const rightInner = width * 0.92;
  const leftOuter = width * 0.04;
  const rightOuter = width * 0.96;

  // Rounded 90-degree Q corner radius clamped safely to available horizontal margin
  const maxR = Math.max(8, Math.min(leftInner - leftOuter, isMobile ? 16 : 40));

  const heroEl = container.querySelector<HTMLElement>('#top');
  const avatarEl = container.querySelector<HTMLElement>('#hero-avatar');
  const statsEl = container.querySelector<HTMLElement>('#stats');
  const projectsEl = container.querySelector<HTMLElement>('#projects');
  const aboutEl = container.querySelector<HTMLElement>('#about');
  const contactEl = container.querySelector<HTMLElement>('#contact');

  const topYOf = (el: HTMLElement | null, fallbackRatio: number) => {
    if (!el) return height * fallbackRatio;
    return safeNum(el.getBoundingClientRect().top - cRect.top, height * fallbackRatio);
  };

  // Dynamic Y coordinates matching exact section bands (with safe spacing for Q radii)
  const yHero = clamp(
    heroEl ? topYOf(heroEl, 0.03) + (isMobile ? 28 : 48) : 120,
    24,
    Math.max(40, height * 0.08),
  );
  const yStats = clamp(topYOf(statsEl, 0.28), yHero + maxR * 3 + 60, height * 0.48);
  const yProjects = clamp(topYOf(projectsEl, 0.48), yStats + maxR * 3 + 60, height * 0.72);
  const yAbout = clamp(topYOf(aboutEl, 0.72), yProjects + maxR * 3 + 60, height * 0.88);
  const yContact = clamp(topYOf(contactEl, 0.88) + 24, yAbout + maxR * 3 + 60, height - 64);

  // Measure avatar so the top Hero horizontal sweep curves cleanly around it
  let avatarCurve = '';
  if (avatarEl && !isMobile) {
    const aRect = avatarEl.getBoundingClientRect();
    const ax = safeNum(aRect.left - cRect.left + aRect.width / 2);
    const aTop = safeNum(aRect.top - cRect.top);
    const ar = safeNum(aRect.width / 2, 100);
    if (yHero >= aTop - 28 && ax - ar - 32 > leftInner && ax + ar + 32 < rightInner) {
      const arcStart = ax - ar - 36;
      const arcEnd = ax + ar + 36;
      const dipY = Math.max(16, aTop - 30);
      avatarCurve =
        ` L ${fmt(arcStart)} ${fmt(yHero)}` +
        ` C ${fmt(arcStart + 28)} ${fmt(yHero)}, ${fmt(ax - ar)} ${fmt(dipY)}, ${fmt(ax)} ${fmt(dipY)}` +
        ` C ${fmt(ax + ar)} ${fmt(dipY)}, ${fmt(arcEnd - 28)} ${fmt(yHero)}, ${fmt(arcEnd)} ${fmt(yHero)}`;
    }
  }

  const r = maxR;

  // Build explicit horizontal zig-zag weave with smooth rounded 90° Q-corners
  const d = [
    // 1. Hero: LEFT -> RIGHT sweep across viewport (~84% width)
    `M ${fmt(leftInner)} ${fmt(yHero)}`,
    avatarCurve,
    `L ${fmt(rightInner)} ${fmt(yHero)}`,
    // Right-edge vertical drop down to Stats
    `Q ${fmt(rightOuter)} ${fmt(yHero)} ${fmt(rightOuter)} ${fmt(yHero + r)}`,
    `L ${fmt(rightOuter)} ${fmt(yStats - r)}`,
    `Q ${fmt(rightOuter)} ${fmt(yStats)} ${fmt(rightInner)} ${fmt(yStats)}`,

    // 2. Stats / Key Outcomes: RIGHT -> LEFT horizontal sweep
    `L ${fmt(leftInner)} ${fmt(yStats)}`,
    // Left-edge vertical drop down to Featured Projects
    `Q ${fmt(leftOuter)} ${fmt(yStats)} ${fmt(leftOuter)} ${fmt(yStats + r)}`,
    `L ${fmt(leftOuter)} ${fmt(yProjects - r)}`,
    `Q ${fmt(leftOuter)} ${fmt(yProjects)} ${fmt(leftInner)} ${fmt(yProjects)}`,

    // 3. Featured Projects: LEFT -> RIGHT horizontal sweep
    `L ${fmt(rightInner)} ${fmt(yProjects)}`,
    // Right-edge vertical drop down to About Navaraj
    `Q ${fmt(rightOuter)} ${fmt(yProjects)} ${fmt(rightOuter)} ${fmt(yProjects + r)}`,
    `L ${fmt(rightOuter)} ${fmt(yAbout - r)}`,
    `Q ${fmt(rightOuter)} ${fmt(yAbout)} ${fmt(rightInner)} ${fmt(yAbout)}`,

    // 4. About Navaraj: RIGHT -> LEFT horizontal sweep
    `L ${fmt(leftInner)} ${fmt(yAbout)}`,
    // Left-edge vertical drop down to Contact
    `Q ${fmt(leftOuter)} ${fmt(yAbout)} ${fmt(leftOuter)} ${fmt(yAbout + r)}`,
    `L ${fmt(leftOuter)} ${fmt(yContact - r)}`,
    `Q ${fmt(leftOuter)} ${fmt(yContact)} ${fmt(leftInner)} ${fmt(yContact)}`,

    // 5. Contact: final LEFT -> RIGHT horizontal sweep
    `L ${fmt(rightInner)} ${fmt(yContact)}`,
  ]
    .filter(Boolean)
    .join(' ');

  const milestones: CornerMilestone[] = [
    { id: 'hero-start', x: leftInner, y: yHero, progress: 0 },
    { id: 'stats-start', x: rightInner, y: yStats, progress: 0.24 },
    { id: 'projects-start', x: leftInner, y: yProjects, progress: 0.48 },
    { id: 'about-start', x: rightInner, y: yAbout, progress: 0.72 },
    { id: 'contact-end', x: rightInner, y: yContact, progress: 0.96 },
  ];

  return { width, height, isMobile, pathD: d, milestones };
}

function colorAt(progress: number): { color: string; halo: string; ring: string } {
  if (progress >= 0.7) {
    return {
      color: '#003893',
      halo: 'rgba(0, 56, 147, 0.16)',
      ring: 'rgba(0, 56, 147, 0.36)',
    };
  }
  if (progress >= 0.42) {
    return {
      color: '#8E1E63',
      halo: 'rgba(142, 30, 99, 0.16)',
      ring: 'rgba(142, 30, 99, 0.36)',
    };
  }
  return {
    color: '#DC143C',
    halo: 'rgba(220, 20, 60, 0.16)',
    ring: 'rgba(220, 20, 60, 0.36)',
  };
}

/**
 * Full-width horizontal zig-zag weave SVG scroll progress path (z-0, pointer-events-none).
 */
export default function ContinuousRibbonPath({
  containerRef,
}: ContinuousRibbonPathProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const prefersReduced = useReducedMotion();
  const [snapshot, setSnapshot] = useState<WeaveSnapshot>({
    width: 1440,
    height: 3600,
    isMobile: false,
    pathD: '',
    milestones: [],
  });
  const [arcMilestones, setArcMilestones] = useState<CornerMilestone[]>([]);
  const [drawnRatio, setDrawnRatio] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 20%', 'end 94%'],
  });

  const mappedLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const smoothLength = useSpring(mappedLength, {
    stiffness: 140,
    damping: 26,
    mass: 0.25,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothLength, 'change', (latest) => {
    if (Number.isFinite(latest)) {
      setDrawnRatio(clamp(latest, 0, 1));
    }
  });

  const remeasure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    setSnapshot(buildHorizontalZigZag(container));
  }, [containerRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    const schedule = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(remeasure);
    };

    schedule();
    const t1 = window.setTimeout(schedule, 220);
    const t2 = window.setTimeout(schedule, 850);

    const ro = new ResizeObserver(schedule);
    ro.observe(container);

    const projectsEl = container.querySelector<HTMLElement>('#projects');
    const mo = new MutationObserver(schedule);
    mo.observe(projectsEl ?? container, {
      childList: true,
      subtree: true,
      attributes: false,
    });

    let active = true;
    document.fonts?.ready
      .then(() => {
        if (active) schedule();
      })
      .catch(() => {
        // Ignore font promise rejection
      });

    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('load', schedule);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
    };
  }, [containerRef, remeasure]);

  useEffect(() => {
    const el = pathRef.current;
    if (!el || !snapshot.pathD || snapshot.milestones.length === 0) {
      setArcMilestones(snapshot.milestones);
      return;
    }

    let total = 0;
    try {
      total = safeNum(el.getTotalLength(), 0);
    } catch {
      setArcMilestones(snapshot.milestones);
      return;
    }
    if (total <= 0) return;

    const samples = 280;
    const pts: { len: number; x: number; y: number }[] = [];
    for (let i = 0; i <= samples; i++) {
      const len = (total * i) / samples;
      try {
        const p = el.getPointAtLength(len);
        if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
          pts.push({ len, x: p.x, y: p.y });
        }
      } catch {
        // Ignore sample edge cases
      }
    }
    if (pts.length === 0) return;

    setArcMilestones(
      snapshot.milestones.map((m, idx) => {
        if (idx === 0) return { ...m, progress: 0 };
        if (idx === snapshot.milestones.length - 1) return { ...m, progress: 0.96 };
        let bestLen = 0;
        let bestDist = Number.POSITIVE_INFINITY;
        for (const p of pts) {
          const dist = Math.hypot(p.x - m.x, p.y - m.y);
          if (dist < bestDist) {
            bestDist = dist;
            bestLen = p.len;
          }
        }
        return { ...m, progress: clamp(bestLen / total, 0.02, 0.95) };
      }),
    );
  }, [snapshot.pathD, snapshot.milestones]);

  useEffect(() => {
    const initial = smoothLength.get();
    if (Number.isFinite(initial)) {
      setDrawnRatio(clamp(initial, 0, 1));
    }
  }, [snapshot.pathD, smoothLength]);

  if (!snapshot.pathD) {
    return null;
  }

  const displayNodes =
    arcMilestones.length === snapshot.milestones.length
      ? arcMilestones
      : snapshot.milestones;
  const strokeWidth = snapshot.isMobile ? 3.5 : 4.5;
  const glowWidth = snapshot.isMobile ? 9 : 13;

  return (
    <svg
      aria-hidden="true"
      width={snapshot.width}
      height={snapshot.height}
      viewBox={`0 0 ${snapshot.width} ${snapshot.height}`}
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="nepal-horizontal-weave-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#DC143C" />
          <stop offset="50%" stopColor="#8E1E63" />
          <stop offset="100%" stopColor="#003893" />
        </linearGradient>
      </defs>

      {/* Subtle background guide track */}
      <path
        d={snapshot.pathD}
        fill="none"
        stroke="rgba(0, 56, 147, 0.16)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft glow behind active progress stroke */}
      <motion.path
        d={snapshot.pathD}
        fill="none"
        stroke="url(#nepal-horizontal-weave-grad)"
        strokeOpacity={0.2}
        strokeWidth={glowWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          pathLength: prefersReduced ? 1 : smoothLength,
        }}
      />

      {/* Primary full-width horizontal zig-zag weave */}
      <motion.path
        ref={pathRef}
        d={snapshot.pathD}
        fill="none"
        stroke="url(#nepal-horizontal-weave-grad)"
        strokeOpacity={1}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          pathLength: prefersReduced ? 1 : smoothLength,
        }}
      />

      {/* Crisp pulsing milestone dots at each horizontal sweep */}
      {displayNodes.map((node) => {
        const lit = prefersReduced || drawnRatio >= Math.max(0, node.progress - 0.02);
        const tone = colorAt(node.progress);

        return (
          <g key={node.id} transform={`translate(${fmt(node.x)}, ${fmt(node.y)})`}>
            <motion.circle
              r={snapshot.isMobile ? 10 : 13}
              fill={tone.halo}
              stroke={tone.ring}
              strokeWidth="1"
              initial={false}
              animate={
                lit
                  ? prefersReduced
                    ? { scale: 1, opacity: 0.7 }
                    : { scale: [0.88, 1.18, 0.88], opacity: [0.78, 0.24, 0.78] }
                  : { scale: 0.6, opacity: 0 }
              }
              transition={
                lit && !prefersReduced
                  ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
              }
            />

            <motion.circle
              r={snapshot.isMobile ? 5.5 : 6.5}
              stroke="#FFFFFF"
              strokeWidth="2"
              initial={false}
              animate={{
                scale: lit ? 1.06 : 0.84,
                fill: lit ? tone.color : 'rgba(0, 56, 147, 0.28)',
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            />
          </g>
        );
      })}
    </svg>
  );
}
