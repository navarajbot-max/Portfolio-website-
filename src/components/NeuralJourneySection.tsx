import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useRef, useState } from 'react';

interface ArchitectureLayer {
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  snippet: string;
  outputs: string[];
  tone: 'blue' | 'glass' | 'white';
}

const LAYERS: ArchitectureLayer[] = [
  {
    step: '01',
    label: 'Interface',
    title: 'Product Intent & Interface',
    subtitle: 'Human clarity before code',
    description:
      'Every system begins by mapping visitor goals, hierarchy, and responsive ergonomics. Clean glass layouts establish depth and trust across both 390px phones and 1440px displays.',
    snippet: `defineExperience({
  palette: ["crimson", "deep-blue", "white"],
  type:    ["Inter", "JetBrains Mono"],
  motion:  "scroll-driven depth"
});`,
    outputs: ['Information Architecture', 'Responsive Grid', 'Accessible Contrast'],
    tone: 'glass',
  },
  {
    step: '02',
    label: 'Orchestration',
    title: 'AI Agent Orchestration',
    subtitle: 'Modern application synthesis',
    description:
      'By directing specialized AI agents with precise specifications and iterative critique, complex features move from concept to production software dramatically faster.',
    snippet: `pipeline.orchestrate([
  "spec -> component synthesis",
  "eval -> visual & type verification",
  "ship -> clean, maintainable code"
]);`,
    outputs: ['Agent Workflows', 'Prompt Architecture', 'Rapid Iteration'],
    tone: 'blue',
  },
  {
    step: '03',
    label: 'Data & APIs',
    title: 'Resilient Data & APIs',
    subtitle: 'Structured state & safety',
    description:
      'Strict input validation, finite numeric guards, local-first media handling, and cached server proxies keep applications fast, predictable, and dependable.',
    snippet: `guardPayload(input, {
  finiteNumbers: true,
  localMediaOnly: true,
  cacheTtlSec: 300
});`,
    outputs: ['Firestore & REST', 'Strict Validation', 'NaN-Safe Guards'],
    tone: 'glass',
  },
  {
    step: '04',
    label: 'Deployment',
    title: 'Global Deployment & Craft',
    subtitle: 'Verified before launch',
    description:
      'Every release is verified across build checks, TypeScript linting, reduced-motion accessibility, and mobile/desktop viewport geometry to ensure zero clipping or overflow.',
    snippet: `verifyRelease({
  viewports: [390, 1440],
  overflow:  "none",
  build:     "clean"
});`,
    outputs: ['Zero-Overflow QA', 'Edge Caching', 'Reduced Motion'],
    tone: 'white',
  },
];

interface LayerCardProps {
  layer: ArchitectureLayer;
  index: number;
  progress: MotionValue<number>;
}

function ScrollDepthPlane({ layer, index, progress }: LayerCardProps) {
  const segStart = Math.max(0, index * 0.21 - 0.04);
  const segPeak = Math.min(0.92, segStart + 0.16);
  const segEnd = Math.min(1, segPeak + 0.28);

  const y = useTransform(progress, [segStart, segPeak, 1], [72, 0, -index * 12]);
  const scale = useTransform(progress, [segStart, segPeak, segEnd], [0.92, 1, 0.965]);
  const opacity = useTransform(progress, [segStart, segPeak, 1], [0.42, 1, 0.78]);
  const lineDraw = useTransform(progress, [segStart, segPeak], [0, 1]);

  const cardSurface =
    layer.tone === 'white'
      ? 'glass-white-slab'
      : layer.tone === 'blue'
        ? 'glass-blue-plane text-white'
        : 'glass-plane-strong text-white';

  const isLight = layer.tone === 'white';

  return (
    <motion.article
      style={{ y, scale, opacity }}
      className={`${cardSurface} relative overflow-hidden rounded-2xl p-6 sm:p-8 will-change-transform`}
    >
      {/* Top Scroll-Drawn Architectural Progress Edge */}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: lineDraw, transformOrigin: '0% 50%' }}
        className={`absolute inset-x-0 top-0 h-[2.5px] ${
          isLight
            ? 'bg-gradient-to-r from-[#C41634] via-[#061B49] to-[#061B49]'
            : 'bg-gradient-to-r from-white via-[#8EB4F0] to-transparent'
        }`}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            isLight ? 'text-[#C41634]' : 'text-white/75'
          }`}
        >
          Layer {layer.step} · {layer.subtitle}
        </span>
      </div>

      <h3
        className={`mt-3 text-xl font-bold tracking-tight sm:text-2xl ${
          isLight ? 'text-[#061B49]' : 'text-white'
        }`}
      >
        {layer.title}
      </h3>

      <p
        className={`mt-3 max-w-2xl text-sm leading-relaxed sm:text-base ${
          isLight ? 'text-[#2E4268]' : 'text-white/86'
        }`}
      >
        {layer.description}
      </p>

      <pre
        className={`mt-5 overflow-x-auto rounded-xl p-4 font-mono text-xs leading-relaxed ${
          isLight
            ? 'bg-[#061B49] text-white/92'
            : 'border border-white/15 bg-[#041232]/72 text-white/92'
        }`}
      >
        <code>{layer.snippet}</code>
      </pre>

      <p
        className={`mt-4 font-mono text-xs ${
          isLight ? 'text-[#4E6287]' : 'text-white/72'
        }`}
      >
        {layer.outputs.join(' · ')}
      </p>
    </motion.article>
  );
}

export default function NeuralJourneySection() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const safe = Number.isFinite(latest) ? latest : 0;
    const normalized = Math.min(Math.max((safe - 0.14) / 0.68, 0), 0.999);
    const nextIdx = Math.floor(normalized * LAYERS.length);
    if (Number.isFinite(nextIdx) && nextIdx !== activeLayerIdx) {
      setActiveLayerIdx(nextIdx);
    }
  });

  // Scroll-drawn neural SVG schematic & fanning glass plates
  const diagramDraw = useTransform(scrollYProgress, [0.08, 0.82], [0, 1]);
  const plate0Y = useTransform(scrollYProgress, [0.05, 0.9], [28, -42]);
  const plate1Y = useTransform(scrollYProgress, [0.05, 0.9], [52, -18]);
  const plate2Y = useTransform(scrollYProgress, [0.05, 0.9], [76, 8]);
  const plate3Y = useTransform(scrollYProgress, [0.05, 0.9], [100, 34]);
  const fanScale = useTransform(scrollYProgress, [0.08, 0.45, 0.92], [0.94, 1, 0.97]);
  const depthRailScale = useTransform(scrollYProgress, [0.1, 0.88], [0.04, 1]);

  const plateOffsets = [plate0Y, plate1Y, plate2Y, plate3Y];

  return (
    <section
      id="architecture"
      ref={containerRef}
      aria-labelledby="architecture-heading"
      className="relative overflow-x-clip py-20 sm:py-28 lg:py-32"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Stage: Live Scroll-Drawn Neural Schematic & Fanning Glass Plates */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-xs font-medium tracking-wide text-white/80">
                  Neural Layer Architecture
                </p>
                <span className="font-mono text-xs font-semibold text-white tabular-nums">
                  0{activeLayerIdx + 1} / 0{LAYERS.length}
                </span>
              </div>

              <h2
                id="architecture-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]"
              >
                Layers that draw, build, and shift as you scroll.
              </h2>

              <p className="mt-4 max-w-md text-base leading-relaxed text-white/84">
                Scroll progress drives the neural schematic below—illuminating each
                frosted plane as ideas move from intent through agent orchestration to
                live production.
              </p>

              {/* Desktop Sticky Scroll-Driven Glass Schematic */}
              <motion.div
                style={{ scale: fanScale }}
                className="relative mt-9 hidden h-[320px] w-full lg:block"
                aria-hidden="true"
              >
                {/* Vertical Scroll Progress Track */}
                <div className="absolute top-0 bottom-0 left-0 w-[2px] overflow-hidden rounded-full bg-white/18">
                  <motion.div
                    style={{ scaleY: depthRailScale, transformOrigin: 'top center' }}
                    className="h-full w-full bg-gradient-to-b from-white via-[#8EB4F0] to-[#061B49]"
                  />
                </div>

                {/* Scroll-Drawn Vector Neural Circuit Connecting All 4 Plates */}
                <svg
                  viewBox="0 0 420 320"
                  fill="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <motion.path
                    d="M36 22 C110 22, 110 88, 180 88 C255 88, 250 156, 325 156 C375 156, 385 224, 340 264"
                    stroke="rgba(255,255,255,0.68)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    style={{ pathLength: diagramDraw }}
                  />
                  <motion.path
                    d="M36 290 C140 270, 210 215, 290 120 C330 72, 365 56, 396 36"
                    stroke="rgba(6,27,73,0.75)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    style={{ pathLength: diagramDraw }}
                  />
                </svg>

                {/* 4 Fanning Frosted Glass Plates Reacting to Active Scroll Chapter */}
                {LAYERS.map((layer, idx) => {
                  const isActive = idx === activeLayerIdx;
                  const isWhitePlate = layer.tone === 'white';
                  const isBluePlate = layer.tone === 'blue';
                  const leftOffset = 28 + idx * 14;
                  const rightOffset = 46 - idx * 14;
                  return (
                    <motion.div
                      key={layer.step}
                      style={{
                        y: plateOffsets[idx],
                        left: `${leftOffset}px`,
                        right: `${rightOffset}px`,
                        top: `${idx * 42}px`,
                      }}
                      animate={{
                        opacity: isActive ? 1 : 0.56,
                        scale: isActive ? 1.03 : 0.97,
                      }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className={`absolute rounded-xl px-4 py-3.5 will-change-transform ${
                        isWhitePlate
                          ? 'glass-white-slab text-[#061B49]'
                          : isBluePlate
                            ? 'glass-blue-plane text-white'
                            : 'glass-plane-strong text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className={isWhitePlate ? 'text-[#C41634]' : 'text-white/75'}>
                          {layer.step} · {layer.label}
                        </span>
                        <span
                          className={`font-semibold ${
                            isActive
                              ? isWhitePlate
                                ? 'text-[#061B49]'
                                : 'text-white'
                              : isWhitePlate
                                ? 'text-[#4E6287]'
                                : 'text-white/50'
                          }`}
                        >
                          {isActive ? 'active' : 'queued'}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Compact Mobile Chapter Progress Strip */}
              <div className="mt-6 flex items-center gap-2 lg:hidden" aria-hidden="true">
                {LAYERS.map((layer, idx) => (
                  <div
                    key={layer.step}
                    className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                      idx <= activeLayerIdx ? 'bg-white' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 4 Scroll-Reactive Frosted Glass Layer Cards */}
          <div className="flex flex-col gap-6 lg:col-span-7 lg:gap-9">
            {LAYERS.map((layer, index) => (
              <ScrollDepthPlane
                key={layer.step}
                layer={layer}
                index={index}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
