import { motion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import GitHubActivityTicker from './GitHubActivityTicker';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function AboutSection() {
  const { about } = useSiteData();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-x-clip py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        {/* Crisp Pure White Architectural Slab on Deep Crimson Canvas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: EASE_SMOOTH }}
          className="glass-white-slab rounded-2xl p-7 sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold text-[#C41634]">
                {about.eyebrow}
              </p>
              <h2
                id="about-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-[#061B49] sm:text-4xl"
              >
                {about.heading}
              </h2>
            </div>

            <div className="lg:col-span-7">
              <div className="space-y-4 text-base leading-relaxed text-[#2E4268]">
                {about.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#061B49]/12 pt-6 sm:grid-cols-3">
                {about.highlights.slice(0, 3).map((highlight, idx) => (
                  <div key={`${highlight}-${idx}`}>
                    <p className="font-mono text-xs font-semibold text-[#C41634] tabular-nums">
                      0{idx + 1}
                    </p>
                    <p className="mt-1.5 text-sm font-medium leading-snug text-[#061B49]">
                      {highlight}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Live GitHub Activity Ticker in Matching Deep Blue Frosted Glass */}
        <GitHubActivityTicker />
      </div>
    </section>
  );
}
