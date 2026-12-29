import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface RibbonStation {
  anchorId: string;
  step: string;
  domain: string;
  title: string;
  description: string;
  snippet: string;
  markers: string[];
  align: 'left' | 'right';
}

const STATIONS: RibbonStation[] = [
  {
    anchorId: 'arch-01',
    step: '01',
    domain: 'Product Intent & Interface',
    title: 'Clarity before architecture',
    description:
      'Every product starts by mapping visitor flow, reading rhythm, and responsive ergonomics across 390px phones and 1440px displays before a single component ships.',
    snippet: `defineFlow({
  palette: ["crimson", "navy", "white"],
  type:    ["Inter", "JetBrains Mono"],
  grid:    "fluid-zero-overflow"
});`,
    markers: ['Information Design', 'Mobile Ergonomics', 'WCAG AA Contrast'],
    align: 'left',
  },
  {
    anchorId: 'arch-02',
    step: '02',
    domain: 'AI Agent Orchestration',
    title: 'Systems built through intelligent direction',
    description:
      'Rather than grinding through repetitive boilerplate by hand, I direct specialized AI agents with exact specifications, critique loops, and architectural judgment to ship rapidly.',
    snippet: `orchestrate([
  "spec -> structured synthesis",
  "eval -> visual & type checks",
  "ship -> clean, living software"
]);`,
    markers: ['Agent Workflows', 'Prompt Architecture', 'Rapid Iteration'],
    align: 'right',
  },
  {
    anchorId: 'arch-03',
    step: '03',
    domain: 'Resilient Data & APIs',
    title: 'Predictable state, guarded edges',
    description:
      'Strict input validation, finite numeric guards, local-first media uploads, and cached server proxies keep real applications responsive even on imperfect networks.',
    snippet: `guardState(payload, {
  finiteNumbers: true,
  localMediaOnly: true,
  offlineFallback: "graceful"
});`,
    markers: ['Firestore & REST', 'Strict Validation', 'NaN-Safe Logic'],
    align: 'left',
  },
  {
    anchorId: 'arch-04',
    step: '04',
    domain: 'Delivery & Craft',
    title: 'Verified end to end before launch',
    description:
      'Production bundles, TypeScript verification, reduced-motion accessibility, and responsive checks ensure every release lands fast, steady, and sharply finished.',
    snippet: `verifyBuild({
  viewports: [390, 1440],
  overflow:  "none",
  status:    "clean"
});`,
    markers: ['Build & Lint QA', 'Edge Caching', 'Reduced Motion'],
    align: 'right',
  },
];

function RibbonStationNode({ station }: { station: RibbonStation }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start 88%', 'center 52%'],
  });

  const branchDraw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [0.42, 1]);
  const textY = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const isLeft = station.align === 'left';

  return (
    <div
      ref={rowRef}
      className="relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6"
    >
      {/* Mobile Dedicated Left-Gutter Ribbon Anchor (centered at x = 22px) */}
      <span
        data-ribbon-anchor={station.anchorId}
        aria-hidden="true"
        className="pointer-events-none absolute top-9 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:hidden"
      />

      {/* Desktop Center Ribbon Anchor Column (Subtly staggered for sweeping S-curve) */}
      <div
        className={`hidden lg:flex lg:col-span-2 lg:items-center ${
          isLeft ? 'lg:order-2 lg:justify-start' : 'lg:order-2 lg:justify-end'
        }`}
      >
        <span
          data-ribbon-anchor={station.anchorId}
          aria-hidden="true"
          className="h-4 w-4 shrink-0"
        />
      </div>

      {/* Content Node Branch (NO Heavy Boxed Glass Card — Open Canvas Along the Ribbon) */}
      <motion.div
        style={{ opacity: textOpacity, y: textY }}
        className={`relative min-w-0 py-6 will-change-transform lg:col-span-5 lg:py-8 ${
          isLeft
            ? 'lg:order-1 lg:pr-4 lg:text-right'
            : 'lg:order-3 lg:pl-4 lg:text-left'
        }`}
      >
        {/* Scroll-Drawn Hairline Connector Linking This Node to the Continuous Ribbon */}
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: branchDraw,
            transformOrigin: 'left center',
          }}
          className="mb-3 h-[1.5px] w-10 bg-gradient-to-r from-white/90 to-transparent lg:hidden"
        />
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: branchDraw,
            transformOrigin: isLeft ? 'right center' : 'left center',
          }}
          className={`hidden h-[1.5px] w-full bg-gradient-to-r lg:block ${
            isLeft
              ? 'from-transparent via-white/35 to-white/90'
              : 'from-white/90 via-white/35 to-transparent'
          }`}
        />

        <p className="mt-4 font-mono text-xs font-semibold text-white/78 tabular-nums">
          {station.step}. {station.domain}
        </p>

        <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
          {station.title}
        </h3>

        <p
          className={`mt-3 text-sm leading-relaxed text-white/82 sm:text-base ${
            isLeft ? 'lg:ml-auto lg:max-w-md' : 'lg:max-w-md'
          }`}
        >
          {station.description}
        </p>

        <pre
          className={`mt-5 overflow-x-auto rounded-lg border border-white/14 bg-[#061B49]/72 px-4 py-3.5 text-left font-mono text-xs leading-relaxed text-white/92 ${
            isLeft ? 'lg:ml-auto lg:max-w-md' : 'lg:max-w-md'
          }`}
        >
          <code>{station.snippet}</code>
        </pre>

        <p className="mt-4 font-mono text-xs text-white/68">
          {station.markers.join(' · ')}
        </p>
      </motion.div>

      {/* Opposite Empty Balance Column on Desktop */}
      <div
        aria-hidden="true"
        className={`hidden lg:block lg:col-span-5 ${
          isLeft ? 'lg:order-3' : 'lg:order-1'
        }`}
      />
    </div>
  );
}

/**
 * Open, continuous ribbon-connected architecture journey.
 * Content illuminates along horizontal branches directly off the central
 * continuous SVG ribbon rather than stacking independent glass cards.
 */
export default function RibbonJourneySection() {
  return (
    <section
      id="pathway"
      aria-labelledby="pathway-heading"
      className="relative z-10 overflow-x-clip py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        {/* Section Lead */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium tracking-wide text-white/78">
            Technical Pathway
          </p>
          <h2
            id="pathway-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]"
          >
            Every discipline connected along one continuous flow.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/82">
            Scroll down to illuminate each node along the ribbon—from initial interface
            intent through AI orchestration, resilient data flows, and launch craft.
          </p>
        </div>

        {/* Continuous Alternating Node Pathway */}
        <div className="relative mt-14 flex flex-col gap-6 sm:mt-16 lg:gap-10">
          {STATIONS.map((station) => (
            <RibbonStationNode key={station.anchorId} station={station} />
          ))}
        </div>
      </div>
    </section>
  );
}
