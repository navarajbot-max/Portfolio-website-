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
      className="relative z-10 overflow-x-clip border-t border-[#003893]/10 bg-[#F8FAFC]/65 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="relative">
          {/* Ribbon Anchor */}
          <span
            data-ribbon-anchor="about"
            data-scroll-anchor="about"
            aria-hidden="true"
            className="pointer-events-none absolute top-3 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:top-1/2 lg:-left-10 lg:-translate-y-1/2"
          />

          <p className="font-mono text-xs font-semibold tracking-wide text-[#DC143C]">
            {about.eyebrow}
          </p>
          <h2
            id="about-heading"
            className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-[#003893] sm:text-4xl"
          >
            {about.heading}
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.48, ease: EASE_SMOOTH }}
          className="mt-10 grid grid-cols-1 gap-10 border-t border-[#003893]/12 pt-10 lg:grid-cols-12 lg:gap-14"
        >
          <div className="lg:col-span-6">
            <div className="space-y-4 text-base leading-relaxed text-[#0F172A]">
              {about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 border-t border-[#003893]/12 pt-6 sm:grid-cols-3">
              {[
                'Modern Web & Mobile Apps',
                'Focus on Clean Design',
                'Built-in SEO',
              ].map((pillar, idx) => (
                <div key={pillar}>
                  <p className="font-mono text-xs font-semibold text-[#DC143C] tabular-nums">
                    0{idx + 1}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold leading-snug text-[#0F172A]">
                    {pillar}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Experience & Education */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold tracking-wide text-[#003893]">
              Experience &amp; Philosophy
            </p>
            <div className="mt-5 space-y-6">
              {EXPERIENCE_NODES.map((item) => (
                <div
                  key={item.role}
                  className="border-b border-[#003893]/12 pb-5 last:border-b-0 last:pb-0"
                >
                  <p className="font-mono text-xs font-semibold text-[#DC143C] tabular-nums">
                    {item.period}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#003893]">
                    {item.role}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <GitHubActivityTicker />
      </div>
    </section>
  );
}
