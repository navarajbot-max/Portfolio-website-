import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

export default function StatsStrip() {
  const { t, currentCode } = useLanguage();
  const { stats, hasCustomStats } = useSiteData();

  return (
    <section
      aria-label="Key impact metrics"
      className="bg-surface pt-6 pb-14 sm:pt-8 sm:pb-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
          {stats.map((stat, index) => {
            const localized = t.stats[index];
            const useOverride = hasCustomStats && currentCode === 'en';
            return (
              <motion.div
                key={`${stat.label}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={{ y: -5 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.07,
                  ease: EASE_LUXE,
                }}
                className="group relative lg:col-span-3 overflow-hidden rounded-2xl border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:border-gold/55 hover:shadow-[var(--shadow-card-hover)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-emerald-deep via-gold to-gold-light transition-transform duration-300 group-hover:scale-x-100"
                />
                <p className="text-3xl font-extrabold tracking-tight text-emerald-deep tabular-nums sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-bold text-espresso">
                  {useOverride ? stat.label : localized?.label || stat.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {useOverride ? stat.detail : localized?.detail || stat.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
