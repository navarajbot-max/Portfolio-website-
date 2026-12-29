import { motion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import GitHubActivityTicker from './GitHubActivityTicker';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const EXPERIENCE_NODES = [
  {
    period: '2025 — Present',
    role: 'AI Systems Engineer & Independent Builder',
    detail:
      'Designing and launching modern web platforms, bilingual experiences, and AI-orchestrated applications for global clients.',
  },
  {
    period: '2023 — 2025',
    role: 'Applied AI & Web Product Workflows',
    detail:
      'Transitioned from traditional foundations into agent-directed engineering—pairing design clarity with rapid prototyping and strict QA.',
  },
  {
    period: 'Foundation',
    role: '+2 Graduate · Diploma in Computer Application',
    detail:
      'Built strong fundamentals in software logic, structured communication, and practical computing systems in Kathmandu, Nepal.',
  },
];

export default function AboutSection() {
  const { about } = useSiteData();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 overflow-x-clip py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        {/* Section Anchor Row Connected to the Continuous Ribbon */}
        <div className="relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6">
          <span
            data-ribbon-anchor="about"
            aria-hidden="true"
            className="pointer-events-none absolute top-4 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:hidden"
          />

          <div className="hidden lg:flex lg:col-span-1 lg:items-center lg:justify-start">
            <span
              data-ribbon-anchor="about"
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            />
          </div>

          <div className="lg:col-span-11">
            <p className="font-mono text-xs font-medium tracking-wide text-white/78">
              {about.eyebrow}
            </p>
            <h2
              id="about-heading"
              className="mt-2.5 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              {about.heading}
            </h2>
          </div>
        </div>

        {/* Open Two-Column Narrative & Experience Node List (Directly on Crimson Canvas) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.48, ease: EASE_SMOOTH }}
          className="mt-10 grid grid-cols-1 gap-10 border-t border-white/18 pt-10 lg:grid-cols-12 lg:gap-14"
        >
          <div className="lg:col-span-6">
            <div className="space-y-4 text-base leading-relaxed text-white/86">
              {about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 border-t border-white/16 pt-6 sm:grid-cols-3">
              {about.highlights.slice(0, 3).map((highlight, idx) => (
                <div key={`${highlight}-${idx}`}>
                  <p className="font-mono text-xs font-semibold text-[#FFD6DE] tabular-nums">
                    0{idx + 1}
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-snug text-white">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Experience Nodes */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-medium tracking-wide text-white/75">
              Experience &amp; Journey
            </p>
            <div className="mt-5 space-y-6">
              {EXPERIENCE_NODES.map((item, idx) => (
                <div
                  key={item.role}
                  className={`border-b border-white/14 pb-5 last:border-b-0 last:pb-0 ${
                    idx === 0 ? 'pt-0' : ''
                  }`}
                >
                  <p className="font-mono text-xs font-semibold text-[#FFD6DE] tabular-nums">
                    {item.period}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold tracking-tight text-white">
                    {item.role}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Live GitHub Activity Ticker Integrated in Matching Deep Navy Band */}
        <GitHubActivityTicker />
      </div>
    </section>
  );
}
