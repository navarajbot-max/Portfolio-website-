import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, Cloud, GitBranch, Layers } from 'lucide-react';
import type { PointerEvent } from 'react';
import { useLanguage } from '../context/LanguageContext';
import GitHubActivityTicker from './GitHubActivityTicker';

interface EngineeringPillar {
  id: string;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  tagEn: string;
  tagNe: string;
  theme: 'crimson' | 'blue';
  icon: typeof BrainCircuit;
}

const ENGINEERING_PILLARS: EngineeringPillar[] = [
  {
    id: 'ai-ml',
    titleEn: 'AI & Machine Learning',
    titleNe: 'एआई र मेसिन लर्निङ',
    descEn:
      'Production LLM workflows, document intelligence, semantic retrieval, and evaluation pipelines built for accuracy and low latency.',
    descNe:
      'उत्पादन-स्तरीय एलएलएम कार्यप्रवाह, कागजात विश्लेषण, सेमान्टिक खोज र सटीक एआई मूल्याङ्कन प्रणालीहरूको निर्माण।',
    tagEn: 'Applied AI & NLP',
    tagNe: 'व्यावहारिक एआई',
    theme: 'crimson',
    icon: BrainCircuit,
  },
  {
    id: 'full-stack-systems',
    titleEn: 'Full-Stack Systems',
    titleNe: 'फुल-स्ट्याक सिस्टम्स',
    descEn:
      'Modern React, Next.js, and TypeScript applications paired with resilient APIs, clean database schemas, and accessible UI engineering.',
    descNe:
      'आधुनिक रियाक्ट, नेक्स्ट.जेएस र टाइपस्क्रिप्ट इन्टरफेससहित सुरक्षित एपिआई र भरपर्दो डेटाबेस आर्किटेक्चर।',
    tagEn: 'Web & Mobile Apps',
    tagNe: 'वेब र मोबाइल एप',
    theme: 'blue',
    icon: Layers,
  },
  {
    id: 'cloud-devops',
    titleEn: 'Cloud & DevOps',
    titleNe: 'क्लाउड र डेभअप्स',
    descEn:
      'Containerized deployments, event-driven data pipelines, CI/CD automation, and cloud observability tuned for uptime and scale.',
    descNe:
      'कन्टेनराइज्ड डिप्लोइमेन्ट, इभेन्ट पाइपलाइन, सीआई/सीडी स्वचालन र उच्च उपलब्धताका लागि क्लाउड पूर्वाधार।',
    tagEn: 'Scalable Infrastructure',
    tagNe: 'क्लाउड पूर्वाधार',
    theme: 'crimson',
    icon: Cloud,
  },
  {
    id: 'open-source-research',
    titleEn: 'Open Source & Research',
    titleNe: 'ओपन सोर्स र अनुसन्धान',
    descEn:
      'Reusable engineering utilities, architectural blueprints, and active experimentation with emerging AI and web platform standards.',
    descNe:
      'पुनः प्रयोगयोग्य इन्जिनियरिङ उपकरण, आर्किटेक्चरल नमुना र नवीन वेब तथा एआई प्रविधिमा निरन्तर अनुसन्धान।',
    tagEn: 'Tools & Exploration',
    tagNe: 'उपकरण र अध्ययन',
    theme: 'blue',
    icon: GitBranch,
  },
];

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

interface TiltPillarCardProps {
  item: EngineeringPillar;
  index: number;
  isNepali: boolean;
}

function TiltPillarCard({ item, index, isNepali }: TiltPillarCardProps) {
  const Icon = item.icon;
  const isCrimson = item.theme === 'crimson';

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (e.pointerType !== 'mouse') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const width = Number.isFinite(rect.width) && rect.width > 0 ? rect.width : 1;
    const height = Number.isFinite(rect.height) && rect.height > 0 ? rect.height : 1;
    const rawPx = (e.clientX - rect.left) / width;
    const rawPy = (e.clientY - rect.top) / height;
    const px = Number.isFinite(rawPx) ? Math.min(Math.max(rawPx, 0), 1) : 0.5;
    const py = Number.isFinite(rawPy) ? Math.min(Math.max(rawPy, 0), 1) : 0.5;
    const rotY = Number.isFinite((px - 0.5) * 10) ? (px - 0.5) * 10 : 0;
    const rotX = Number.isFinite((0.5 - py) * 9) ? (0.5 - py) * 9 : 0;
    card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-8px)`;
    card.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = (e: PointerEvent<HTMLElement>) => {
    const card = e.currentTarget;
    card.style.transform = '';
    card.style.removeProperty('--sheen-x');
    card.style.removeProperty('--sheen-y');
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.45,
        delay: index * 0.07,
        ease: EASE_SMOOTH,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl p-7 text-white will-change-transform transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-2 ${
        isCrimson
          ? 'bg-[#DC143C] shadow-[0_12px_28px_-14px_rgba(220,20,60,0.45)] hover:shadow-[10px_22px_42px_-12px_rgba(220,20,60,0.58)]'
          : 'bg-[#003893] shadow-[0_12px_28px_-14px_rgba(0,56,147,0.45)] hover:shadow-[10px_22px_42px_-12px_rgba(0,56,147,0.58)]'
      }`}
    >
      {/* Subtle pointer-reactive specular highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(240px circle at var(--sheen-x, 50%) var(--sheen-y, 20%), rgba(255,255,255,0.18), transparent 65%)',
        }}
      />

      {/* Subtle corner geometric highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 ease-out group-hover:scale-150"
      />

      <div className="relative z-10">
        <div className="inline-flex h-13 w-13 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs transition-transform duration-300 ease-out group-hover:scale-110">
          <Icon className="h-6 w-6 text-white" aria-hidden="true" />
        </div>

        <p className="mt-5 text-[11px] font-semibold tracking-wider text-white/80 uppercase">
          0{index + 1} · {isNepali ? item.tagNe : item.tagEn}
        </p>

        <h3 className="mt-2 text-lg font-extrabold leading-snug text-white">
          {isNepali ? item.titleNe : item.titleEn}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-white/90">
          {isNepali ? item.descNe : item.descEn}
        </p>
      </div>

      <a
        href="#projects"
        className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/95 transition-colors hover:text-white"
      >
        {isNepali ? 'परियोजनाहरू हेर्नुहोस्' : 'Explore Work'}
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </a>
    </motion.article>
  );
}

export default function InitiativesSection() {
  const { currentCode } = useLanguage();
  const isNepali = currentCode === 'ne';

  return (
    <section
      id="initiatives"
      aria-labelledby="initiatives-heading"
      className="bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.48, ease: EASE_SMOOTH }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold tracking-wider text-[#DC143C] uppercase sm:text-sm">
            {isNepali ? 'मुख्य कार्यक्षेत्र' : 'FEATURED WORK'}
          </p>
          <h2
            id="initiatives-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl"
          >
            {isNepali
              ? 'कोर इन्जिनियरिङ स्तम्भहरू'
              : 'Core Engineering Pillars'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-text-secondary">
            {isNepali
              ? 'एआई प्रणाली, फुल-स्ट्याक वेब आर्किटेक्चर, क्लाउड पूर्वाधार र ओपन सोर्स अनुसन्धानमा आधारित व्यावहारिक समाधानहरू।'
              : 'Core disciplines spanning applied intelligence, full-stack architecture, cloud infrastructure, and open-source engineering.'}
          </p>
        </motion.div>

        {/* 4 Alternating Crimson & Royal Blue Engineering Pillar Cards with 3D Tilt */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ENGINEERING_PILLARS.map((item, idx) => (
            <TiltPillarCard
              key={item.id}
              item={item}
              index={idx}
              isNepali={isNepali}
            />
          ))}
        </div>

        {/* Live GitHub Contribution Stats & Recent Commits Ticker */}
        <GitHubActivityTicker />
      </div>
    </section>
  );
}
