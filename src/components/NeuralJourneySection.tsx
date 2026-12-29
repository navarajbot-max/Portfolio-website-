import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useRef, useState } from 'react';

interface StoryMilestone {
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  snippet: string;
  outputs: string[];
}

const MILESTONES: StoryMilestone[] = [
  {
    step: '01',
    label: 'Intent',
    title: 'Product Intent & Interface',
    subtitle: 'Human clarity before code',
    description:
      'Every project begins along a clear narrative arc—mapping goals, accessible hierarchy, and fluid responsiveness verified across both 390px phones and 1440px displays.',
    snippet: `defineExperience({
  palette: ["crimson", "deep-navy", "white"],
  type:    ["Inter", "JetBrains Mono"],
  spine:   "continuous-ribbon"
});`,
    outputs: ['Information Architecture', 'Responsive Flow', 'WCAG AA Contrast'],
  },
  {
    step: '02',
    label: 'Orchestration',
    title: 'AI Agent Orchestration',
    subtitle: 'Modern application synthesis',
    description:
      'Directing specialized AI agents with tight specifications and iterative critique compresses the distance from concept to dependable production software.',
    snippet: `pipeline.orchestrate([
  "spec -> interface synthesis",
  "eval -> visual & type verification",
  "ship -> clean, maintainable code"
]);`,
    outputs: ['Agent Workflows', 'Prompt Architecture', 'Rapid Iteration'],
  },
  {
    step: '03',
    label: 'Resilience',
    title: 'Data Integrity & Safety',
    subtitle: 'Structured state & guards',
    description:
      'Finite numeric guards, local-first media persistence, cached server proxies, and resilient offline fallbacks keep real-world applications predictable.',
    snippet: `guardPayload(input, {
  finiteNumbers: true,
  localMediaOnly: true,
  offlineFallback: true
});`,
    outputs: ['Firestore & REST', 'Input Validation', 'NaN-Safe Guards'],
  },
  {
    step: '04',
    label: 'Delivery',
    title: 'Global Delivery & Craft',
    subtitle: 'Verified before launch',
    description:
      'Every release clears strict TypeScript checks, production bundling, reduced-motion accessibility, and mobile/desktop viewport verification with zero clipping.',
    snippet: `verifyRelease({
  viewports: [390, 1440],
  overflow:  "none",
  build:     "clean"
});`,
    outputs: ['Zero-Overflow QA', 'Edge Caching', 'Reduced Motion'],
  },
];

interface MilestoneRowProps {
  item: StoryMilestone;
  index: number;
  progress: MotionValue<number>;
  isActive: boolean;
}

function RibbonMilestone({ item, index, progress, isActive }: MilestoneRowProps) {
  const start = Math.max(0, index * 0.22);
  const peak = Math.min(0.92, start + 0.16);

  const opacity = useTransform(progress, [start, peak], [0.42, 1]);
  const y = useTransform(progress, [start, peak], [28, 0]);
  const branchDraw = useTransform(progress, [start, peak], [0, 1]);

  const isRightSide = index % 2 === 1;

  return (
    <div className="relative grid grid-cols-1 items-start md:grid-cols-12 md:gap-8">
      {/* Desktop Center Spine Node */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:absolute md:top-2 md:left-1/2 md:z-20 md:flex md:-translate-x-1/2 md:items-center md:justify-center"
      >
        <motion.div
          animate={{
            scale: isActive ? 1.25 : 0.9,
            backgroundColor: isActive ? '#FFFFFF' : '#061B49',
            borderColor: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="h-4 w-4 rounded-full border-2 shadow-[0_0_22px_rgba(255,255,255,0.45)]"
        />
      </div>

      {/* Mobile Left Spine Node */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-0 z-20 flex items-center justify-center md:hidden"
      >
        <motion.div
          animate={{
            scale: isActive ? 1.2 : 0.9,
            backgroundColor: isActive ? '#FFFFFF' : '#061B49',
          }}
          transition={{ duration: 0.25 }}
          className="h-3.5 w-3.5 rounded-full border-2 border-white/80"
        />
      </div>

      {/* Open Editorial Story Node (Alternates Left / Right on Desktop, Zero Heavy Card Boxes) */}
      <motion.article
        style={{ opacity, y }}
        className={`pl-9 md:pl-0 ${
          isRightSide
            ? 'md:col-span-5 md:col-start-8'
            : 'md:col-span-5 md:col-start-1 md:text-right'
        }`}
      >
        {/* Crisp Connecting Branch Hairline Drawn by Scroll */}
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: branchDraw,
            transformOrigin: isRightSide ? 'left center' : 'right center',
          }}
          className={`mb-4 h-[1.5px] w-full bg-gradient-to-r ${
            isRightSide
              ? 'from-white via-white/55 to-transparent'
              : 'from-transparent via-white/55 to-white'
          }`}
        />

        <p className="font-mono text-xs font-semibold tracking-wide text-white/80 tabular-nums">
          {item.step} · {item.subtitle}
        </p>

        <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
          {item.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-white/84 sm:text-base">
          {item.description}
        </p>

        <pre
          className={`mt-5 overflow-x-auto rounded-lg bg-[#041232]/82 px-4 py-3.5 text-left font-mono text-xs leading-relaxed text-white/92`}
        >
          <code>{item.snippet}</code>
        </pre>

        <p className="mt-4 font-mono text-xs text-white/70">
          {item.outputs.join(' · ')}
        </p>
      </motion.article>
    </div>
  );
}

export default function NeuralJourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 60%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const safe = Number.isFinite(latest) ? latest : 0;
    const clamped = Math.min(Math.max(safe, 0), 0.999);
    const nextIdx = Math.floor(clamped * MILESTONES.length);
    if (Number.isFinite(nextIdx) && nextIdx !== activeIdx) {
      setActiveIdx(nextIdx);
    }
  });

  const spineDraw = useTransform(smoothProgress, [0, 1], [0.02, 1]);

  return (
    <section
      id="architecture"
      ref={sectionRef}
      aria-labelledby="architecture-heading"
      className="relative overflow-x-clip py-20 sm:py-28 lg:py-32"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        {/* Clean Editorial Section Header */}
        <div className="flex flex-col gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-wide text-white/80">
              Engineering Spine
            </p>
            <h2
              id="architecture-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]"
            >
              One continuous pathway from concept to launch.
            </h2>
          </div>

          <p className="font-mono text-xs font-semibold text-white tabular-nums shrink-0">
            0{activeIdx + 1} / 0{MILESTONES.length} · {MILESTONES[activeIdx]?.label}
          </p>
        </div>

        {/* Continuous Ribbon Path Connecting All 4 Open Story Nodes */}
        <div className="relative mt-14 sm:mt-20">
          {/* Desktop Center Sinuous Curve */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 960"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none hidden md:absolute md:inset-y-0 md:left-1/2 md:block md:h-full md:w-28 md:-translate-x-1/2"
          >
            {/* Secondary Deep Navy Pathway */}
            <path
              d="M 60 0 C 110 120, 10 240, 60 360 C 110 480, 10 600, 60 720 C 102 820, 28 900, 60 960"
              stroke="rgba(6, 27, 73, 0.52)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Unlit White Guide Curve */}
            <path
              d="M 60 0 C 110 120, 10 240, 60 360 C 110 480, 10 600, 60 720 C 102 820, 28 900, 60 960"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            {/* Illuminated White Ribbon Drawn by Scroll */}
            <motion.path
              d="M 60 0 C 110 120, 10 240, 60 360 C 110 480, 10 600, 60 720 C 102 820, 28 900, 60 960"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: spineDraw }}
            />
          </svg>

          {/* Mobile Left Vertical Ribbon Spine */}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 960"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-y-0 left-0 block h-full w-4 md:hidden"
          >
            <path
              d="M 7 0 C 13 180, 2 360, 7 540 C 12 720, 3 840, 7 960"
              stroke="rgba(6, 27, 73, 0.58)"
              strokeWidth="6"
            />
            <path
              d="M 7 0 C 13 180, 2 360, 7 540 C 12 720, 3 840, 7 960"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d="M 7 0 C 13 180, 2 360, 7 540 C 12 720, 3 840, 7 960"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: spineDraw }}
            />
          </svg>

          <div className="flex flex-col gap-16 sm:gap-20 md:gap-24">
            {MILESTONES.map((item, idx) => (
              <RibbonMilestone
                key={item.step}
                item={item}
                index={idx}
                progress={smoothProgress}
                isActive={idx <= activeIdx}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
