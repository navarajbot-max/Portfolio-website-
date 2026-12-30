import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { type ProjectCaseStudy } from '../data/siteContent';
import { isLocalImageSrc } from '../lib/validation';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
}

type FilterTab = 'All' | 'AI Agents' | 'Web Apps' | 'Open Source';

const FILTER_TABS: FilterTab[] = ['All', 'AI Agents', 'Web Apps', 'Open Source'];

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

function matchesTab(project: ProjectCaseStudy, tab: FilterTab): boolean {
  if (tab === 'All') return true;
  if (tab === 'AI Agents') return project.category === 'AI Software';
  if (tab === 'Web Apps') return project.category === 'Web Development';
  if (tab === 'Open Source') return project.category === 'Automation';
  return true;
}

function tabLabelForCategory(category: ProjectCaseStudy['category']): string {
  if (category === 'AI Software') return 'AI Agents';
  if (category === 'Web Development') return 'Web Apps';
  return 'Open Source';
}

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
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#003893] to-[#002769] px-6 text-center text-white"
      >
        <span className="text-sm font-bold">{title}</span>
        <span className="mt-1 font-mono text-[11px] text-white/75">Case study visual</span>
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
  const [selectedTab, setSelectedTab] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleProjects = useMemo(() => {
    const tokens = trimmedQuery ? trimmedQuery.split(/\s+/).filter(Boolean) : [];
    return projects.filter((project) => {
      if (!matchesTab(project, selectedTab)) {
        return false;
      }
      if (tokens.length === 0) return true;

      const searchableText = [
        project.title,
        project.shortSummary,
        project.category,
        tabLabelForCategory(project.category),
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
  }, [projects, selectedTab, trimmedQuery]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-10 overflow-x-clip border-t border-[#003893]/10 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="relative max-w-xl">
            <span
              data-ribbon-anchor="projects"
              data-scroll-anchor="projects"
              aria-hidden="true"
              className="pointer-events-none absolute top-3 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:top-1/2 lg:-left-10 lg:-translate-y-1/2"
            />
            <p className="font-mono text-xs font-semibold tracking-wide text-[#DC143C]">
              Featured Projects
            </p>
            <h2
              id="projects-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#003893] sm:text-4xl"
            >
              Case studies &amp; shipped systems.
            </h2>
          </div>

          {/* Interactive Category Filter Tabs with Shared layoutId Active Crimson Pill */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#003893]/14 bg-[#F8FAFC] p-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = selectedTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTab(tab)}
                  className={`relative min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-[#003893] hover:text-[#DC143C]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeProjectFilter"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#DC143C] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant Search Input */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-lg">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#475569]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search keyword, stack, or architecture (e.g. React, RAG)..."
              aria-label="Search projects"
              className="h-11 w-full rounded-xl border border-[#003893]/18 bg-white pr-10 pl-10 text-sm text-[#0F172A] placeholder:text-[#475569] transition-colors focus:border-[#DC143C] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#475569] transition-colors hover:bg-[#FDF0F3] hover:text-[#DC143C] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p aria-live="polite" className="font-mono text-xs text-[#475569] tabular-nums">
            Showing {visibleProjects.length} of {projects.length}
          </p>
        </div>

        {/* Animated Filterable Grid with AnimatePresence (mode="popLayout") */}
        {visibleProjects.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#003893]/14 bg-[#F8FAFC] px-6 py-14 text-center">
            <h3 className="text-base font-bold text-[#003893]">No matching projects found</h3>
            <p className="mt-1.5 max-w-md text-sm text-[#475569]">
              Try another keyword or clear your filters to view all work.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTab('All');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#DC143C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B01030] cursor-pointer"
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
                  initial={{ opacity: 0, scale: 0.95, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.93, y: 10 }}
                  whileHover={{ y: -4 }}
                  transition={{
                    layout: { type: 'spring', stiffness: 360, damping: 32 },
                    duration: 0.28,
                    delay: (index % 3) * 0.03,
                    ease: EASE_SMOOTH,
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#003893]/14 bg-white shadow-[0_10px_28px_-20px_rgba(0,56,147,0.22)] transition-colors hover:border-[#003893]/35"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#003893]">
                    <ProjectThumbnail
                      src={project.thumbnail}
                      alt={project.thumbnailAlt}
                      title={project.title}
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="font-mono text-[11px] font-semibold text-[#DC143C] tabular-nums">
                      {tabLabelForCategory(project.category)} · {project.year}
                    </p>

                    <h3 className="mt-2 text-lg font-bold leading-snug text-[#003893]">
                      {project.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                      {project.shortSummary}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#003893]/10 pt-4">
                      <p className="truncate font-mono text-[11px] text-[#475569]">
                        {project.tags.slice(0, 3).join(' · ')}
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#003893] whitespace-nowrap transition-colors hover:text-[#DC143C] cursor-pointer"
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
