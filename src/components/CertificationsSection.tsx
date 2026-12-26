import { motion } from 'framer-motion';
import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

export default function CertificationsSection() {
  const { t } = useLanguage();
  const { certifications } = useSiteData();

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: EASE_LUXE }}
            className="max-w-2xl"
          >
            <p className="inline-flex items-center gap-2.5 text-sm font-bold text-gold-btn">
              <span className="h-0.5 w-6 rounded-full bg-gold" aria-hidden="true" />
              {t.credentials.eyebrow}
            </p>
            <h2
              id="credentials-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-espresso sm:text-4xl"
            >
              {t.credentials.heading}
            </h2>
            <p className="mt-3 text-base text-text-secondary">
              {t.credentials.subheading}
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_LUXE }}
            className="inline-flex items-center gap-2 text-xs font-medium text-text-muted"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-deep" aria-hidden="true" />
            <span>{t.credentials.placeholderNote}</span>
          </motion.p>
        </div>

        {/* Balanced 2 x 2 Grid inside 12-Column Layout */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-12">
          {certifications.map((cert, index) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              whileHover={{ y: -5 }}
              transition={{
                duration: 0.45,
                delay: (index % 2) * 0.08,
                ease: EASE_LUXE,
              }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-slate-band p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:border-gold/60 hover:bg-surface hover:shadow-[var(--shadow-card-hover)] sm:p-7 lg:col-span-6"
            >
              {/* Subtle Gold Top Highlight Bar on Hover */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-emerald-deep via-gold to-gold-light transition-transform duration-300 group-hover:scale-x-100"
              />

              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/35 bg-surface text-gold-btn shadow-2xs transition-colors group-hover:bg-gold-soft">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div>
                      {cert.issuer && (
                        <p className="text-xs font-bold tracking-wide text-emerald-deep uppercase">
                          {cert.issuer}
                        </p>
                      )}
                      {cert.issuedDate && (
                        <p className="mt-0.5 text-xs font-medium text-text-muted tabular-nums">
                          {t.credentials.issuedLabel} {cert.issuedDate}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {cert.title && (
                  <h3 className="mt-5 text-xl font-bold leading-snug tracking-tight text-espresso transition-colors group-hover:text-emerald-deep">
                    {cert.title}
                  </h3>
                )}

                {cert.summary && (
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    {cert.summary}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                {cert.credentialId ? (
                  <p className="font-mono text-xs text-text-muted tabular-nums">
                    {t.credentials.credentialIdLabel}:{' '}
                    <span className="font-medium text-espresso">{cert.credentialId}</span>
                  </p>
                ) : (
                  <span />
                )}

                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-btn whitespace-nowrap transition-colors hover:text-gold-hover"
                  >
                    {t.credentials.verifyLink}
                    <ExternalLink
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
