import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

type SkillFilterCategory = 'All' | 'Frontend' | 'Backend' | 'AI Systems' | 'Cloud DevOps';

const SKILL_FILTERS: SkillFilterCategory[] = [
  'All',
  'Frontend',
  'Backend',
  'AI Systems',
  'Cloud DevOps',
];

const FRONTEND_KEYWORDS = ['react', 'next', 'typescript', 'tailwind', 'css', 'html', 'ui', 'seo', 'vue', 'angular', 'vite', 'framer'];
const AI_KEYWORDS = ['python', 'pytorch', 'tensorflow', 'vector', 'langchain', 'rag', 'llm', 'ml', 'ai', 'nlp', 'embedding', 'openai', 'gemini'];
const CLOUD_KEYWORDS = ['aws', 'gcp', 'azure', 'docker', 'kubernetes', 'k8s', 'ci/cd', 'observability', 'terraform', 'devops', 'cloud', 'linux', 'nginx'];
const BACKEND_KEYWORDS = ['node', 'rest', 'graphql', 'fastapi', 'express', 'postgres', 'sql', 'kafka', 'redis', 'mongo', 'api', 'backend', 'celery', 'go'];

function classifySkillItem(groupCategory: string, skill: string): Exclude<SkillFilterCategory, 'All'> {
  const cat = groupCategory.toLowerCase();
  if (cat === 'frontend') return 'Frontend';
  if (cat === 'backend') return 'Backend';
  if (cat === 'ai systems' || cat === 'ai') return 'AI Systems';
  if (cat === 'cloud devops' || cat === 'cloud & devops' || cat === 'devops') return 'Cloud DevOps';

  const token = skill.toLowerCase();
  if (FRONTEND_KEYWORDS.some((kw) => token.includes(kw))) return 'Frontend';
  if (AI_KEYWORDS.some((kw) => token.includes(kw))) return 'AI Systems';
  if (CLOUD_KEYWORDS.some((kw) => token.includes(kw))) return 'Cloud DevOps';
  if (BACKEND_KEYWORDS.some((kw) => token.includes(kw))) return 'Backend';

  if (cat.includes('web') || cat.includes('front')) return 'Frontend';
  if (cat.includes('ai')) return 'AI Systems';
  if (cat.includes('cloud') || cat.includes('delivery')) return 'Cloud DevOps';
  return 'Backend';
}

export default function AboutSection() {
  const { t, currentCode } = useLanguage();
  const { about, hasCustomAbout } = useSiteData();
  const [selectedSkillCategory, setSelectedSkillCategory] = useState<SkillFilterCategory>('All');

  const isNepali = currentCode === 'ne';
  const useOverride = hasCustomAbout && currentCode === 'en';
  const eyebrow = useOverride ? about.eyebrow : t.about.eyebrow;
  const heading = useOverride ? about.heading : t.about.heading;
  const paragraphs = useOverride ? about.paragraphs : t.about.paragraphs;
  const highlights = useOverride ? about.highlights : t.about.highlights;

  const filterLabel = (cat: SkillFilterCategory) => {
    if (!isNepali) return cat;
    switch (cat) {
      case 'All':
        return 'सबै';
      case 'Frontend':
        return 'फ्रन्टएन्ड';
      case 'Backend':
        return 'ब्याकेन्ड';
      case 'AI Systems':
        return 'एआई सिस्टम्स';
      case 'Cloud DevOps':
        return 'क्लाउड डेभअप्स';
    }
  };

  const normalizedGroups = useMemo(() => {
    const buckets: Record<Exclude<SkillFilterCategory, 'All'>, string[]> = {
      Frontend: [],
      Backend: [],
      'AI Systems': [],
      'Cloud DevOps': [],
    };

    for (const group of about.skillGroups) {
      for (const item of group.items) {
        const target = classifySkillItem(group.category, item);
        if (!buckets[target].includes(item)) {
          buckets[target].push(item);
        }
      }
    }

    return (['Frontend', 'Backend', 'AI Systems', 'Cloud DevOps'] as const)
      .map((category) => ({
        category,
        items: buckets[category],
      }))
      .filter((group) => group.items.length > 0);
  }, [about.skillGroups]);

  const visibleSkillGroups =
    selectedSkillCategory === 'All'
      ? normalizedGroups
      : normalizedGroups.filter((group) => group.category === selectedSkillCategory);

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

          {/* Right 6 Columns: Capabilities Summary with Interactive Category Filter Bar */}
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

              {/* Category Filter Bar */}
              <div
                role="tablist"
                aria-label={
                  isNepali ? 'प्रविधि श्रेणी अनुसार फिल्टर गर्नुहोस्' : 'Filter technologies by category'
                }
                className="mt-5 flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1.5"
              >
                {SKILL_FILTERS.map((category) => {
                  const active = selectedSkillCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSkillCategory(category)}
                      className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                        active ? 'text-white' : 'text-text-secondary hover:text-espresso'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeSkillCategory"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-emerald-deep shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{filterLabel(category)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 divide-y divide-border-subtle">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleSkillGroups.map((group) => (
                    <motion.div
                      key={group.category}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EASE_LUXE }}
                      className="py-5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold tracking-wide text-gold-btn uppercase">
                          {filterLabel(group.category)}
                        </h4>
                        <span className="text-[11px] font-medium text-text-muted tabular-nums">
                          {group.items.length}
                        </span>
                      </div>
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
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
