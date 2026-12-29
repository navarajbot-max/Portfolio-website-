import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';

type SkillDomainId = 'frontend' | 'backend' | 'ai-systems' | 'cloud-devops';

interface SkillDomain {
  id: SkillDomainId;
  label: string;
  headline: string;
  summary: string;
  capabilities: string[];
  codeSample: string;
  outcome: string;
}

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    headline: 'Responsive, motion-driven web interfaces',
    summary:
      'High-contrast editorial layouts, glassmorphic depth planes, fluid typography, and smooth scroll choreography verified across mobile and desktop viewports.',
    capabilities: [
      'React & TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'Responsive Systems',
      'Accessibility (WCAG AA)',
    ],
    codeSample: `const MotionPlane = ({ progress }) => {
  const y = useTransform(progress, [0, 1], [40, -24]);
  return <motion.section style={{ y }} />;
};`,
    outcome: 'Fluid experiences with zero horizontal overflow at 390px and 1440px.',
  },
  {
    id: 'backend',
    label: 'Backend',
    headline: 'Structured APIs, proxies & reliable persistence',
    summary:
      'Express server proxies, Firestore real-time state, strict schema validation, and local-first media persistence designed to remain resilient under real usage.',
    capabilities: [
      'Node.js & Express',
      'Firestore Rules',
      'REST API Proxies',
      'Input Validation',
      'Local Storage Sync',
    ],
    codeSample: `function safeCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}`,
    outcome: 'Predictable data flows protected against NaN values and malformed payloads.',
  },
  {
    id: 'ai-systems',
    label: 'AI Systems',
    headline: 'Agent-orchestrated software & applied AI',
    summary:
      'Designing full-featured digital products by pairing architectural thinking with modern AI agents—translating clear specifications into working software rapidly.',
    capabilities: [
      'AI Agent Orchestration',
      'Prompt Engineering',
      'Multi-Language Translation',
      'Evaluation Workflows',
      'RAG Concepts',
    ],
    codeSample: `const workflow = {
  design:  "minimalist-spec",
  build:   "agent-assisted-synthesis",
  verify:  ["compile", "lint", "viewport-audit"]
};`,
    outcome: 'Faster product cycles without sacrificing usability, clarity, or polish.',
  },
  {
    id: 'cloud-devops',
    label: 'Cloud DevOps',
    headline: 'Automated builds, caching & global delivery',
    summary:
      'Clean Vite production bundling, in-memory response caching for external APIs, graceful fallbacks, and strict build/lint verification before shipping.',
    capabilities: [
      'Vite Bundling',
      'In-Memory API Caching',
      'Environment Isolation',
      'TypeScript Strict Checks',
      'Error Boundaries',
    ],
    codeSample: `const CACHE_TTL_MS = 5 * 60 * 1000;
if (entry && Number.isFinite(entry.expiresAt) && entry.expiresAt > Date.now()) {
  return res.json(entry.data);
}`,
    outcome: 'Fast global loads with resilient fallbacks when upstream APIs throttle.',
  },
];

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

/**
 * Single clear interactive element for skills:
 * Visitors click any discipline tab to inspect capabilities, code patterns,
 * and concrete delivery outcomes inside a high-contrast white & deep-blue slab.
 */
export default function SkillsExplorerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<SkillDomainId>('frontend');
  const activeDomain =
    SKILL_DOMAINS.find((domain) => domain.id === activeId) ?? SKILL_DOMAINS[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  const inspectorY = useTransform(smoothProgress, [0, 1], [44, 0]);
  const inspectorScale = useTransform(smoothProgress, [0, 1], [0.96, 1]);
  const inspectorOpacity = useTransform(smoothProgress, [0, 1], [0.6, 1]);
  const edgeDraw = useTransform(smoothProgress, [0, 1], [0, 1]);

  const backdropY = useTransform(smoothProgress, [0, 1], [28, -12]);
  const backdropScale = useTransform(smoothProgress, [0, 1], [0.93, 1]);
  const backdropOpacity = useTransform(smoothProgress, [0, 1], [0.22, 0.5]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-x-clip py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium tracking-wide text-white/80">
            Interactive Capabilities
          </p>
          <h2
            id="skills-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Explore the stack by layer.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-white/82">
            Select any engineering discipline below to inspect the tools, patterns, and
            delivery standards behind every build.
          </p>
        </div>

        {/* Single Clear Interactive Skills Element: Layered Depth Backing + Segmented Glass Rail + White/Blue Inspector */}
        <div className="relative mt-10">
          <motion.div
            aria-hidden="true"
            style={{ y: backdropY, scale: backdropScale, opacity: backdropOpacity }}
            className="pointer-events-none absolute -inset-x-2 -bottom-4 top-5 rounded-2xl border border-white/20 bg-[#061B49]/55 backdrop-blur-md will-change-transform sm:-inset-x-3 sm:-bottom-5"
          />

          <motion.div
            style={{ y: inspectorY, scale: inspectorScale, opacity: inspectorOpacity }}
            className="relative overflow-hidden rounded-2xl border border-white/25 shadow-[0_24px_64px_-22px_rgba(4,14,38,0.62)] will-change-transform"
          >
            {/* Scroll-drawn architectural top conduit */}
            <motion.div
              aria-hidden="true"
              style={{ scaleX: edgeDraw, transformOrigin: 'left center' }}
              className="pointer-events-none h-[3px] w-full bg-gradient-to-r from-[#C41634] via-white to-[#0C2C70]"
            />

            {/* Interactive Discipline Switcher */}
            <div
              role="tablist"
              aria-label="Engineering skill domains"
              className="glass-blue-plane flex flex-wrap gap-1.5 border-b border-white/18 p-2.5 sm:p-3"
            >
            {SKILL_DOMAINS.map((domain) => {
              const selected = domain.id === activeId;
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(domain.id)}
                  className={`relative min-h-[42px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected ? 'text-[#061B49]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="activeSkillDomainTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{domain.label}</span>
                </button>
              );
            })}
          </div>

          {/* High-Contrast White & Deep Blue Architecture Inspector */}
          <div className="glass-white-slab p-6 sm:p-9 lg:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDomain.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
              >
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs font-semibold text-[#C41634]">
                    {activeDomain.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#061B49] sm:text-[1.75rem]">
                    {activeDomain.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#2E4268] sm:text-base">
                    {activeDomain.summary}
                  </p>

                  <p className="mt-6 border-t border-[#061B49]/12 pt-4 font-mono text-xs leading-relaxed text-[#061B49]">
                    {activeDomain.capabilities.join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <pre className="overflow-x-auto rounded-xl bg-[#061B49] p-5 font-mono text-xs leading-relaxed text-white shadow-inner sm:text-[13px]">
                    <code>{activeDomain.codeSample}</code>
                  </pre>
                  <p className="mt-4 text-sm font-medium text-[#2E4268]">
                    {activeDomain.outcome}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
