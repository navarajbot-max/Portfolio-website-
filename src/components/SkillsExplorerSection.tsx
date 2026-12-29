import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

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
    headline: 'Minimalist, motion-driven web interfaces',
    summary:
      'High-contrast editorial hierarchy, continuous ribbon choreography, fluid typography, and responsive ergonomics verified across 390px mobile and 1440px desktop viewports.',
    capabilities: [
      'React & TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'Responsive Systems',
      'Accessibility (WCAG AA)',
    ],
    codeSample: `const RibbonFlow = ({ progress }) => {
  return <motion.path style={{ pathLength: progress }} />;
};`,
    outcome: 'Seamless motion and zero horizontal overflow across mobile and desktop.',
  },
  {
    id: 'backend',
    label: 'Backend',
    headline: 'Structured APIs, proxies & reliable persistence',
    summary:
      'Express server proxies, Firestore rules & offline-safe connection guards, strict payload validation, and local-first media persistence designed for real-world resilience.',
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
    outcome: 'Predictable data flows protected against NaN values and offline stalls.',
  },
  {
    id: 'ai-systems',
    label: 'AI Systems',
    headline: 'Agent-orchestrated software & applied AI',
    summary:
      'Designing complete digital products by pairing architectural thinking with specialized AI agents—translating crisp specifications into dependable working applications.',
    capabilities: [
      'AI Agent Orchestration',
      'Prompt Engineering',
      'Multi-Language Translation',
      'Evaluation Workflows',
      'RAG Concepts',
    ],
    codeSample: `const workflow = {
  design:  "ribbon-driven-spec",
  build:   "agent-assisted-synthesis",
  verify:  ["compile", "lint", "viewport-qa"]
};`,
    outcome: 'Rapid product delivery without sacrificing clarity, usability, or polish.',
  },
  {
    id: 'cloud-devops',
    label: 'Cloud DevOps',
    headline: 'Clean production builds, caching & delivery',
    summary:
      'Optimized Vite production bundling, in-memory response caching for upstream APIs, graceful offline fallbacks, and strict TypeScript checks before launch.',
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
 * Open ribbon-connected interactive Skills Hub (single clear interactive element for skills).
 * Sits directly over the Deep Crimson canvas with a Deep Navy technical band instead of
 * isolated stacked glass cards.
 */
export default function SkillsExplorerSection() {
  const [activeId, setActiveId] = useState<SkillDomainId>('frontend');
  const activeDomain =
    SKILL_DOMAINS.find((domain) => domain.id === activeId) ?? SKILL_DOMAINS[0];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative z-10 overflow-x-clip py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        {/* Section Anchor Row Connected to the Continuous Ribbon */}
        <div className="relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6">
          <span
            data-ribbon-anchor="skills"
            aria-hidden="true"
            className="pointer-events-none absolute top-4 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:hidden"
          />

          <div className="hidden lg:flex lg:col-span-1 lg:items-center lg:justify-start">
            <span
              data-ribbon-anchor="skills"
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            />
          </div>

          <div className="lg:col-span-11">
            <p className="font-mono text-xs font-medium tracking-wide text-white/78">
              Interactive Capabilities
            </p>
            <h2
              id="skills-heading"
              className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Select a technical node to inspect the stack.
            </h2>
          </div>
        </div>

        {/* Open Deep Navy Band Integrated Across the Flow */}
        <div className="mt-10 border-y border-white/20 bg-[#061B49]/68 backdrop-blur-md">
          {/* Interactive Discipline Switcher */}
          <div
            role="tablist"
            aria-label="Engineering skill domains"
            className="flex flex-wrap gap-1.5 border-b border-white/15 px-4 py-3 sm:px-8"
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
                    selected ? 'text-[#061B49]' : 'text-white/78 hover:text-white'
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

          {/* Active Discipline Content */}
          <div className="px-5 py-7 sm:px-8 sm:py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDomain.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
              >
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs font-semibold text-[#FFD6DE]">
                    {activeDomain.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
                    {activeDomain.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/82 sm:text-base">
                    {activeDomain.summary}
                  </p>

                  <p className="mt-6 border-t border-white/14 pt-4 font-mono text-xs leading-relaxed text-white/88">
                    {activeDomain.capabilities.join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <pre className="overflow-x-auto rounded-lg border border-white/14 bg-[#041232]/85 p-5 font-mono text-xs leading-relaxed text-white sm:text-[13px]">
                    <code>{activeDomain.codeSample}</code>
                  </pre>
                  <p className="mt-4 text-sm font-medium text-white/78">
                    {activeDomain.outcome}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
