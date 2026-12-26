import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

export default function AboutSection() {
  const { t, currentCode } = useLanguage();
  const { about, hasCustomAbout } = useSiteData();

  const useOverride = hasCustomAbout && currentCode === 'en';
  const eyebrow = useOverride ? about.eyebrow : t.about.eyebrow;
  const heading = useOverride ? about.heading : t.about.heading;
  const paragraphs = useOverride ? about.paragraphs : t.about.paragraphs;
  const highlights = useOverride ? about.highlights : t.about.highlights;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left 6 Columns: Narrative Bio */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EASE_LUXE }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2.5 text-sm font-bold text-gold-btn">
              <span className="h-0.5 w-6 rounded-full bg-gold" aria-hidden="true" />
              {eyebrow}
            </p>

            <h2
              id="about-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-espresso sm:text-4xl"
            >
              {heading}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-text-secondary">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <ul className="mt-7 space-y-3">
              {highlights.map((highlight, idx) => (
                <motion.li
                  key={`${highlight}-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.35, delay: 0.1 + idx * 0.06, ease: EASE_LUXE }}
                  className="flex items-start gap-3 text-sm font-medium text-espresso"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-btn"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Right 6 Columns: Capabilities Summary */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.52, delay: 0.1, ease: EASE_LUXE }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl border border-border-subtle bg-slate-band p-6 shadow-[var(--shadow-card)] sm:p-8">
              <h3 className="text-lg font-bold text-espresso">
                {t.about.skillsHeading}
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                {t.about.skillsSubheading}
              </p>

              <div className="mt-6 divide-y divide-border-subtle">
                {about.skillGroups.map((group) => (
                  <div key={group.category} className="py-5 first:pt-0 last:pb-0">
                    <h4 className="text-xs font-bold tracking-wide text-gold-btn uppercase">
                      {group.category}
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <motion.span
                          key={item}
                          whileHover={{ y: -2, scale: 1.03 }}
                          transition={{ duration: 0.15 }}
                          className="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-emerald-deep shadow-2xs transition-colors hover:border-gold/60"
                        >
                          {item}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
