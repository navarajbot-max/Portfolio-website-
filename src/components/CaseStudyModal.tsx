import { AnimatePresence, motion } from 'framer-motion';
import { Code2, ExternalLink, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { type ProjectCaseStudy } from '../data/siteContent';
import { isLocalImageSrc, isSafeUrl } from '../lib/validation';

interface CaseStudyModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
}

export default function CaseStudyModal({ project, onClose }: CaseStudyModalProps) {
  const { t } = useLanguage();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [project, onClose]);

  const localizedItem = project
    ? t.projects.items.find((item) => item.id === project.id)
    : undefined;

  const categoryLabel = (category: ProjectCaseStudy['category']) => {
    switch (category) {
      case 'AI Software':
        return t.projects.categories.ai;
      case 'Web Development':
        return t.projects.categories.web;
      case 'Automation':
        return t.projects.categories.automation;
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="case-study-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 p-4 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-surface shadow-2xl"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border-subtle bg-surface/95 px-6 py-5 backdrop-blur-sm sm:px-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-crimson-soft px-2.5 py-0.5 text-xs font-bold text-crimson">
                    {categoryLabel(project.category)}
                  </span>
                  <span className="rounded-full bg-navy/8 px-2.5 py-0.5 text-xs font-semibold text-navy">
                    {project.client} · {project.year}
                  </span>
                </div>
                <h2
                  id="case-study-modal-title"
                  className="mt-2 text-xl font-extrabold tracking-tight text-navy sm:text-2xl"
                >
                  {localizedItem?.title || project.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={t.projects.close}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-secondary transition-colors hover:border-crimson/40 hover:bg-crimson-soft hover:text-crimson cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-6 sm:px-8 sm:py-7">
              {/* Thumbnail */}
              <div className="overflow-hidden rounded-xl border border-border-subtle bg-slate-band aspect-[16/9]">
                {isLocalImageSrc(project.thumbnail) ? (
                  <img
                    src={project.thumbnail}
                    alt={project.thumbnailAlt}
                    width={960}
                    height={540}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-emerald-deep px-6 text-center text-sm font-bold text-white">
                    {project.title}
                  </div>
                )}
              </div>

              {/* Key Results Strip */}
              <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-navy p-5 text-white sm:grid-cols-3">
                {project.keyResults.map((result) => (
                  <div key={result.label} className="text-center sm:text-start">
                    <dd className="text-2xl font-extrabold tracking-tight tabular-nums">
                      {result.metric}
                    </dd>
                    <dt className="mt-0.5 text-xs font-medium text-slate-300">
                      {result.label}
                    </dt>
                  </div>
                ))}
              </dl>

              {/* Problem & Solution */}
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold text-crimson uppercase tracking-wide">
                    {t.projects.modalProblem}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {localizedItem?.problem || project.problem}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-navy uppercase tracking-wide">
                    {t.projects.modalSolution}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {localizedItem?.solution || project.solution}
                  </p>
                </div>
              </div>

              {/* Architecture / Stack */}
              <div className="mt-7 rounded-xl border border-border-subtle bg-slate-band p-5">
                <h3 className="text-sm font-bold text-navy">
                  {t.projects.modalStack}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.architectureStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 font-mono text-xs font-medium text-navy"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Link Placeholders */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  {project.liveUrl && isSafeUrl(project.liveUrl) && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-crimson px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-crimson-hover"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {t.projects.modalLivePreview}
                    </a>
                  )}
                  {project.repoUrl && isSafeUrl(project.repoUrl) && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-navy/20 bg-surface px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-slate-band"
                    >
                      <Code2 className="h-4 w-4" aria-hidden="true" />
                      {t.projects.modalRepo}
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-semibold text-text-secondary transition-colors hover:text-navy cursor-pointer"
                >
                  {t.projects.close}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
