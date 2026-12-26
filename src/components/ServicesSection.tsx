import { motion } from 'framer-motion';
import { Check, Code2, Cpu, Workflow } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { type ServiceItem } from '../data/siteContent';
import WaveDivider from './WaveDivider';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

function ServiceIcon({ type }: { type: ServiceItem['icon'] }) {
  const iconClass = 'h-6 w-6 text-gold-btn transition-transform duration-200 group-hover:scale-110';
  switch (type) {
    case 'cpu':
      return <Cpu className={iconClass} aria-hidden="true" />;
    case 'code':
      return <Code2 className={iconClass} aria-hidden="true" />;
    case 'workflow':
      return <Workflow className={iconClass} aria-hidden="true" />;
  }
}

export default function ServicesSection() {
  const { t, currentCode } = useLanguage();
  const { services, hasCustomServices } = useSiteData();

  return (
    <>
      <WaveDivider
        fromColor="var(--color-surface)"
        toColor="var(--color-slate-band)"
        accent
        heightClass="h-10 sm:h-14 md:h-16"
      />

      <section
        id="services"
        aria-labelledby="services-heading"
        className="bg-slate-band py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: EASE_LUXE }}
            className="max-w-2xl"
          >
            <p className="inline-flex items-center gap-2.5 text-sm font-bold text-gold-btn">
              <span className="h-0.5 w-6 rounded-full bg-gold" aria-hidden="true" />
              {t.services.eyebrow}
            </p>
            <h2
              id="services-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-espresso sm:text-4xl"
            >
              {t.services.heading}
            </h2>
            <p className="mt-3 text-base text-text-secondary">
              {t.services.subheading}
            </p>
          </motion.div>

          {/* 3 x 4-Column Service Grid */}
          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-12">
            {services.map((service, index) => {
              const useOverride = hasCustomServices && currentCode === 'en';
              const localized = t.services.items.find((item) => item.id === service.id);
              const title = useOverride ? service.title : localized?.title || service.title;
              const description = useOverride
                ? service.description
                : localized?.description || service.description;
              const deliverables = useOverride
                ? service.deliverables
                : localized?.deliverables || service.deliverables;

              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  whileHover={{ y: -6 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                    ease: EASE_LUXE,
                  }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface p-7 shadow-[var(--shadow-card)] transition-all duration-200 hover:border-gold/60 hover:shadow-[var(--shadow-card-hover)] lg:col-span-4"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-emerald-deep via-gold to-gold-light transition-transform duration-300 group-hover:scale-x-100"
                  />

                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gold/30 bg-gold-soft">
                    <ServiceIcon type={service.icon} />
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-tight text-espresso">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-[15px]">
                    {description}
                  </p>

                  <ul className="mt-6 flex-1 space-y-2.5 border-t border-border-subtle pt-5">
                    {deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm font-medium text-espresso"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <WaveDivider
        fromColor="var(--color-slate-band)"
        toColor="var(--color-surface)"
        flip
        heightClass="h-10 sm:h-14 md:h-16"
      />
    </>
  );
}
