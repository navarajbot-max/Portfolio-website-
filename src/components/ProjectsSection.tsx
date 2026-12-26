import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  type ProjectCaseStudy,
  type ProjectCategory,
} from '../data/siteContent';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'AI Software',
  'Web Development',
  'Automation',
];

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

function ProjectThumbnail({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-emerald-deep px-6 text-center text-white"
      >
        <span className="text-sm font-bold">{title}</span>
        <span className="mt-1 text-xs text-stone-300">Thumbnail placeholder</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={640}
      height={360}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
  );
}

export default function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const { t, currentCode } = useLanguage();
  const { projects, hasCustomProjects } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');

  const categoryLabel = (cat: ProjectCategory) => {
    switch (cat) {
      case 'All':
        return t.projects.categories.all;
      case 'AI Software':
        return t.projects.categories.ai;
      case 'Web Development':
        return t.projects.categories.web;
      case 'Automation':
        return t.projects.categories.automation;
    }
  };

  const visibleProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="bg-surface py-16 sm:py-24 border-t border-border-subtle/70"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: EASE_LUXE }}
            className="max-w-2xl"
          >
            <p className="inline-flex items-center gap-2.5 text-sm font-bold text-[#DC143C]">
              <span className="h-0.5 w-6 rounded-full bg-[#DC143C]" aria-hidden="true" />
              {t.projects.eyebrow}
            </p>
            <h2
              id="projects-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl"
            >
              {t.projects.heading}
            </h2>
            <p className="mt-3 text-base text-text-secondary">
              {t.projects.subheading}
            </p>
          </motion.div>

          {/* Interactive Category Filter Tabs with Sliding layoutId Pill */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-slate-band p-1.5"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active ? 'text-white' : 'text-text-secondary hover:text-espresso'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeProjectFilter"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-emerald-deep shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{categoryLabel(category)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Column Responsive Project Grid */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-12"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => {
              const useOverride = hasCustomProjects && currentCode === 'en';
              const localizedItem = t.projects.items.find((item) => item.id === project.id);
              const title = useOverride ? project.title : localizedItem?.title || project.title;
              const summary = useOverride
                ? project.shortSummary
                : localizedItem?.shortSummary || project.shortSummary;

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ y: -6 }}
                  transition={{
                    duration: 0.38,
                    delay: (index % 3) * 0.05,
                    ease: EASE_LUXE,
                  }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-card)] transition-all duration-200 hover:border-gold/60 hover:shadow-[var(--shadow-card-hover)] lg:col-span-4"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-band">
                    <ProjectThumbnail
                      src={project.thumbnail}
                      alt={project.thumbnailAlt}
                      title={title}
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    {/* Gold & Deep Emerald Category Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[11px] font-bold text-gold-btn">
                        {categoryLabel(project.category)}
                      </span>
                      <span className="rounded-full bg-emerald-deep/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-deep tabular-nums">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-lg font-bold leading-snug text-espresso transition-colors group-hover:text-emerald-deep">
                      {title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-text-secondary">
                      {summary}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                      <p className="font-mono text-[11px] font-medium text-text-muted truncate">
                        {project.tags.join(' · ')}
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-gold-btn whitespace-nowrap transition-colors hover:text-gold-hover cursor-pointer"
                      >
                        {t.projects.viewCaseStudy}
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
