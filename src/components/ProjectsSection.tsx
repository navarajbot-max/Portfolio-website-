import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import {
  type ProjectCaseStudy,
  type ProjectCategory,
} from '../data/siteContent';
import { isLocalImageSrc } from '../lib/validation';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'AI Software',
  'Web Development',
  'Automation',
];

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

function ProjectThumbnail({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !isLocalImageSrc(src)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#061B49] to-[#0C2C70] px-6 text-center text-white"
      >
        <span className="text-sm font-semibold">{title}</span>
        <span className="mt-1 font-mono text-[11px] text-white/65">Case study visual</span>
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
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
  );
}

export default function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const { projects } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleProjects = useMemo(() => {
    const tokens = trimmedQuery ? trimmedQuery.split(/\s+/).filter(Boolean) : [];
    return projects.filter((project) => {
      if (selectedCategory !== 'All' && project.category !== selectedCategory) {
        return false;
      }
      if (tokens.length === 0) return true;

      const searchableText = [
        project.title,
        project.shortSummary,
        project.category,
        project.year,
        project.client,
        project.problem,
        project.solution,
        ...project.tags,
        ...project.architectureStack,
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((token) => searchableText.includes(token));
    });
  }, [projects, selectedCategory, trimmedQuery]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative overflow-x-clip border-t border-white/15 py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium tracking-wide text-white/80">
              Selected Work
            </p>
            <h2
              id="projects-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Case studies &amp; shipped systems.
            </h2>
          </div>

          {/* Interactive Category Filter Control */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="glass-blue-plane flex flex-wrap items-center gap-1 rounded-xl p-1"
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
                  className={`relative min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#061B49]' : 'text-white/78 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeProjectFilter"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant Search Input */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-lg">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/65"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search keyword, stack, or architecture (e.g. React, RAG)..."
              aria-label="Search projects"
              className="h-11 w-full rounded-xl border border-white/22 bg-white/[0.08] pr-10 pl-10 text-sm text-white placeholder:text-white/55 backdrop-blur-md transition-colors focus:border-white focus:bg-[#061B49]/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p aria-live="polite" className="font-mono text-xs text-white/75 tabular-nums">
            Showing {visibleProjects.length} of {projects.length}
          </p>
        </div>

        {/* Frosted Glass Case Study Grid (Zero Pill Metadata) */}
        {visibleProjects.length === 0 ? (
          <div className="glass-plane mt-10 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
            <h3 className="text-base font-bold text-white">No matching projects found</h3>
            <p className="mt-1.5 max-w-md text-sm text-white/75">
              Try another keyword or clear your filters to view all work.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#061B49] transition-colors hover:bg-white/90 cursor-pointer"
            >
              Clear search &amp; filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -5 }}
                  transition={{
                    duration: 0.35,
                    delay: (index % 3) * 0.05,
                    ease: EASE_SMOOTH,
                  }}
                  className="glass-plane-strong group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-white/45"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061B49]">
                    <ProjectThumbnail
                      src={project.thumbnail}
                      alt={project.thumbnailAlt}
                      title={project.title}
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    {/* Clean Unboxed Metadata */}
                    <p className="font-mono text-[11px] text-white/70 tabular-nums">
                      {project.category} · {project.year}
                    </p>

                    <h3 className="mt-2.5 text-lg font-bold leading-snug text-white">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/78">
                      {project.shortSummary}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                      <p className="truncate font-mono text-[11px] text-white/65">
                        {project.tags.slice(0, 3).join(' · ')}
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-80 cursor-pointer"
                      >
                        Details
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
