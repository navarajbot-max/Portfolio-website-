import { motion, useReducedMotion } from 'framer-motion';
import { Github } from 'lucide-react';
import type { ReactNode } from 'react';

export interface TechStackItem {
  id: string;
  label: string;
  accent: 'crimson' | 'blue';
  duration: number;
  icon: ReactNode;
}

export interface TechStackGroup {
  id: string;
  title: string;
  accent: 'crimson' | 'blue';
  items: readonly TechStackItem[];
}

/* ---------- Minimalist Crisp Brand/Tool Glyphs (16x16) ---------- */

function GeminiApiGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 2c.6 5.6 4.4 9.4 10 10-5.6.6-9.4 4.4-10 10-.6-5.6-4.4-9.4-10-10 5.6-.6 9.4-4.4 10-10z"
        fill="currentColor"
      />
    </svg>
  );
}

function ClaudeGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 2.8v18.4M2.8 12h18.4M5.5 5.5l13 13M18.5 5.5l-13 13"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OpenAIGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 3a4.5 4.5 0 014 2.4A4.5 4.5 0 0120.2 12a4.5 4.5 0 01-4.2 6.6A4.5 4.5 0 0112 21a4.5 4.5 0 01-4-2.4A4.5 4.5 0 013.8 12 4.5 4.5 0 018 5.4 4.5 4.5 0 0112 3z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <polygon
        points="12,8.4 15.1,10.2 15.1,13.8 12,15.6 8.9,13.8 8.9,10.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HuggingFaceGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9.2" cy="10.2" r="1.1" fill="currentColor" />
      <circle cx="14.8" cy="10.2" r="1.1" fill="currentColor" />
      <path
        d="M8.5 14a4.1 4.1 0 007 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OllamaGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M7.5 19v-7.5a4.5 4.5 0 019 0V19M8.5 8V4.2M15.5 8V4.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.2" cy="12.2" r="1" fill="currentColor" />
      <circle cx="13.8" cy="12.2" r="1" fill="currentColor" />
      <path d="M11 15h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function LangChainGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M10.2 13.8a3.8 3.8 0 005.4 0l2.8-2.8a3.8 3.8 0 10-5.4-5.4l-1.4 1.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M13.8 10.2a3.8 3.8 0 00-5.4 0l-2.8 2.8a3.8 3.8 0 105.4 5.4l1.4-1.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MidjourneyGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M5 17.2c3-4.6 5.2-8.2 7-12.4 2.5 4.1 4.8 7.8 7 12.4M3.5 18.8c2.8-1 5.6-1 8.5 0s5.7 1 8.5 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VSCodeGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M17.5 2.5L9.1 10.1 4.6 6.7 2.8 7.7v8.6l1.8 1 4.5-3.4 8.4 7.6 3.7-1.8V4.3l-3.7-1.8zM17.4 17l-5.7-5 5.7-5v10z"
        fill="currentColor"
      />
    </svg>
  );
}

function GoogleAIStudioGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 2.5l2.3 6.2L20.5 11l-6.2 2.3L12 19.5l-2.3-6.2L3.5 11l6.2-2.3L12 2.5z"
        fill="currentColor"
      />
      <circle cx="18.5" cy="5.5" r="1.7" fill="currentColor" fillOpacity="0.6" />
    </svg>
  );
}

function CursorGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.5V12m0 0l8-5m-8 5l-8-5m8 5v9.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 12l5.2-3.2-1.8 6.4L12 12z" fill="currentColor" />
    </svg>
  );
}

function V0Glyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M3.5 7.5l4.4 9 4.4-9M15 7.5h2.5a3 3 0 013 3v3a3 3 0 01-3 3H15a3 3 0 01-3-3v-3a3 3 0 013-3z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NextJsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M9 15.8V8.4l7.6 9.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15.2 8.4v4.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TypeScriptGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3.2" fill="currentColor" />
      <text
        x="12.2"
        y="16.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="9.8"
        fontWeight="800"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        TS
      </text>
    </svg>
  );
}

function ViteGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12.2 20.5L3.6 5.2a.7.7 0 01.7-1l7.9 1.6a.7.7 0 00.3 0l7.2-1.5a.7.7 0 01.8 1L12.2 20.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M13.6 4.4L10.3 11h3.2l-1.3 5.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BunGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 4.6c4.8 0 8.5 3.1 8.5 7 0 3.7-3.7 6.8-8.5 6.8S3.5 15.3 3.5 11.6c0-3.9 3.7-7 8.5-7z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="9.2" cy="12" r="1.1" fill="currentColor" />
      <circle cx="14.8" cy="12" r="1.1" fill="currentColor" />
      <path
        d="M10.4 14.5c.9.7 2.3.7 3.2 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10.2 5.4l1.1 2.1M13.8 5.4l-1.1 2.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TurboRepoGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="8.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeDasharray="16 5 16 5"
      />
      <circle cx="12" cy="12" r="4.4" fill="currentColor" />
    </svg>
  );
}

function SupabaseGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M13.2 2.8L4.8 13.4h6.8l-.8 7.8 8.4-10.6h-6.8l.8-7.8z"
        fill="currentColor"
      />
    </svg>
  );
}

function VercelGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path d="M12 3.8l9.2 16H2.8L12 3.8z" fill="currentColor" />
    </svg>
  );
}

function DockerGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="2.8" height="2.6" rx="0.4" fill="currentColor" />
      <rect x="8.6" y="10" width="2.8" height="2.6" rx="0.4" fill="currentColor" />
      <rect x="12.2" y="10" width="2.8" height="2.6" rx="0.4" fill="currentColor" />
      <rect x="8.6" y="6.6" width="2.8" height="2.6" rx="0.4" fill="currentColor" />
      <rect x="12.2" y="6.6" width="2.8" height="2.6" rx="0.4" fill="currentColor" />
      <path
        d="M3 13.8h14.4c1.2 0 2.2-.3 3.1-1.1.3.7.4 1.6-.2 2.7-1.1 2-3.7 3.4-7.8 3.4C6.9 18.8 3.6 16.9 3 13.8z"
        fill="currentColor"
      />
    </svg>
  );
}

function RedisGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path d="M12 4.2L20.5 8 12 11.8 3.5 8 12 4.2z" fill="currentColor" />
      <path
        d="M3.5 12L12 15.8 20.5 12"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 15.8L12 19.6l8.5-3.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PostgreSQLGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="12" cy="6.2" rx="7.2" ry="3.1" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M4.8 6.2v11.6c0 1.7 3.2 3.1 7.2 3.1s7.2-1.4 7.2-3.1V6.2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M4.8 12c0 1.7 3.2 3.1 7.2 3.1s7.2-1.4 7.2-3.1"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function PyTorchGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M15.9 7.6l-1.3 1.3a4.9 4.9 0 11-6.9 0L12.6 4l1.3-1.3-1.3-1.2-6.2 6.2a6.8 6.8 0 109.5 0z"
        fill="currentColor"
      />
      <circle cx="14.5" cy="5.6" r="1.35" fill="currentColor" />
    </svg>
  );
}

/* ---------- 23 Curated Tools Grouped into 3 Categories ---------- */

export const TECH_STACK_GROUPS: readonly TechStackGroup[] = [
  {
    id: 'ai-models',
    title: 'AI Models & Agents',
    accent: 'crimson',
    items: [
      { id: 'gemini-api', label: 'Gemini API', accent: 'crimson', duration: 3.1, icon: <GeminiApiGlyph /> },
      { id: 'claude', label: 'Claude', accent: 'blue', duration: 3.9, icon: <ClaudeGlyph /> },
      { id: 'openai', label: 'OpenAI', accent: 'crimson', duration: 3.5, icon: <OpenAIGlyph /> },
      { id: 'huggingface', label: 'Hugging Face', accent: 'blue', duration: 4.3, icon: <HuggingFaceGlyph /> },
      { id: 'ollama', label: 'Ollama', accent: 'crimson', duration: 3.0, icon: <OllamaGlyph /> },
      { id: 'langchain', label: 'LangChain', accent: 'blue', duration: 4.1, icon: <LangChainGlyph /> },
      { id: 'midjourney', label: 'Midjourney', accent: 'crimson', duration: 3.6, icon: <MidjourneyGlyph /> },
    ],
  },
  {
    id: 'dev-workflow',
    title: 'Development & UI Workflow',
    accent: 'blue',
    items: [
      { id: 'vscode', label: 'VS Code', accent: 'blue', duration: 3.4, icon: <VSCodeGlyph /> },
      { id: 'ai-studio', label: 'Google AI Studio', accent: 'crimson', duration: 4.4, icon: <GoogleAIStudioGlyph /> },
      { id: 'cursor', label: 'Cursor', accent: 'blue', duration: 3.2, icon: <CursorGlyph /> },
      { id: 'v0', label: 'v0', accent: 'crimson', duration: 4.0, icon: <V0Glyph /> },
      {
        id: 'github',
        label: 'GitHub',
        accent: 'blue',
        duration: 4.5,
        icon: <Github className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      { id: 'nextjs', label: 'Next.js', accent: 'crimson', duration: 3.3, icon: <NextJsGlyph /> },
      { id: 'typescript', label: 'TypeScript', accent: 'blue', duration: 4.2, icon: <TypeScriptGlyph /> },
      { id: 'vite', label: 'Vite', accent: 'crimson', duration: 3.7, icon: <ViteGlyph /> },
      { id: 'bun', label: 'Bun', accent: 'blue', duration: 4.1, icon: <BunGlyph /> },
      { id: 'turborepo', label: 'TurboRepo', accent: 'crimson', duration: 3.5, icon: <TurboRepoGlyph /> },
    ],
  },
  {
    id: 'cloud-infra',
    title: 'Cloud, Data & Infra',
    accent: 'crimson',
    items: [
      { id: 'supabase', label: 'Supabase', accent: 'crimson', duration: 3.5, icon: <SupabaseGlyph /> },
      { id: 'vercel', label: 'Vercel', accent: 'blue', duration: 4.3, icon: <VercelGlyph /> },
      { id: 'docker', label: 'Docker', accent: 'crimson', duration: 3.2, icon: <DockerGlyph /> },
      { id: 'redis', label: 'Redis', accent: 'blue', duration: 3.8, icon: <RedisGlyph /> },
      { id: 'postgresql', label: 'PostgreSQL', accent: 'crimson', duration: 4.4, icon: <PostgreSQLGlyph /> },
      { id: 'pytorch', label: 'PyTorch', accent: 'blue', duration: 3.1, icon: <PyTorchGlyph /> },
    ],
  },
];

interface FloatingSkillBadgeProps {
  item: TechStackItem;
  index: number;
}

/**
 * GPU-accelerated staggered floating pill badge.
 * - Outer motion.div handles interactive spring hover lift (scale 1.1, y -5)
 *   and tap press (scale 0.96) cleanly without interrupting the loop.
 * - Inner motion.div runs infinite y bobbing [0, -6, 0] and tilt [-1, 1, -1].
 * - Alternating Crimson Red / Deep Blue soft halo glow animates opacity/scale only.
 */
export function FloatingSkillBadge({ item, index }: FloatingSkillBadgeProps) {
  const prefersReduced = useReducedMotion();
  const isCrimson = item.accent === 'crimson';
  const delay = (index % 10) * 0.18;

  const haloColorClass = isCrimson
    ? 'shadow-[0_0_20px_rgba(220,20,60,0.32)] ring-1 ring-[#DC143C]/32'
    : 'shadow-[0_0_20px_rgba(0,56,147,0.28)] ring-1 ring-[#003893]/28';

  const pillBorderClass = isCrimson
    ? 'border-[#DC143C]/22 hover:border-[#DC143C]/55'
    : 'border-[#003893]/20 hover:border-[#003893]/50';

  const iconColorClass = isCrimson ? 'text-[#DC143C]' : 'text-[#003893]';

  return (
    <motion.div
      className="relative will-change-transform"
      whileHover={prefersReduced ? undefined : { scale: 1.1, y: -5 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
    >
      <motion.div
        animate={
          prefersReduced
            ? { y: 0, rotate: 0 }
            : {
                y: [0, -6, 0],
                rotate: [-1, 1, -1],
              }
        }
        transition={
          prefersReduced
            ? { duration: 0 }
            : {
                duration: item.duration,
                delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className={`relative inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-semibold shadow-[0_8px_22px_-16px_rgba(0,56,147,0.26)] transition-colors sm:text-[13px] ${pillBorderClass}`}
      >
        {/* GPU-composited pulsing halo (opacity + scale only) */}
        <motion.span
          aria-hidden="true"
          animate={
            prefersReduced
              ? { opacity: 0.18, scale: 1 }
              : {
                  opacity: [0.16, 0.68, 0.16],
                  scale: [0.98, 1.07, 0.98],
                }
          }
          transition={
            prefersReduced
              ? { duration: 0 }
              : {
                  duration: item.duration + 0.25,
                  delay: delay + 0.12,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          className={`pointer-events-none absolute inset-0 rounded-full will-change-transform ${haloColorClass}`}
        />

        <span className={`relative z-10 inline-flex items-center ${iconColorClass}`}>
          {item.icon}
        </span>

        <span className="relative z-10 whitespace-nowrap shrink-0 leading-none tracking-[-0.01em] text-[#0F172A]">
          {item.label}
        </span>
      </motion.div>
    </motion.div>
  );
}

/**
 * Dedicated Tech Stack & AI Workflow section placed directly beneath
 * the Hero section, displaying all 23 modern tools grouped cleanly across
 * AI Models & Agents, Development & UI Workflow, and Cloud, Data & Infra.
 */
export default function TechStackSection() {
  let runningIndex = 0;

  return (
    <section
      id="stack"
      aria-labelledby="tech-stack-heading"
      className="relative z-10 overflow-x-clip border-t border-[#003893]/10 bg-white/75 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="relative mb-10 flex flex-col gap-3 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wide text-[#DC143C]">
              Tech Stack &amp; AI Workflow
            </p>
            <h2
              id="tech-stack-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#003893] sm:text-3xl"
            >
              23 tools powering modern AI products.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#475569]">
            Curated across foundation models, agent frameworks, UI engineering, and reliable
            cloud infrastructure.
          </p>
        </div>

        <div className="space-y-9 sm:space-y-10">
          {TECH_STACK_GROUPS.map((group) => (
            <div key={group.id}>
              <p
                className={`mb-4 font-mono text-xs font-semibold tracking-wide ${
                  group.accent === 'crimson' ? 'text-[#DC143C]' : 'text-[#003893]'
                }`}
              >
                {group.title}
              </p>

              <div
                role="list"
                aria-label={group.title}
                className="flex flex-wrap items-center gap-3 py-1.5 sm:gap-3.5"
              >
                {group.items.map((item) => {
                  const idx = runningIndex++;
                  return (
                    <div key={item.id} role="listitem">
                      <FloatingSkillBadge item={item} index={idx} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
