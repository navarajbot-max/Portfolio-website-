import { motion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Lock, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import NBLogo from './NBLogo';
import RhododendronCluster from './RhododendronCluster';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

interface FooterProps {
  onOpenAdmin: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  const { currentCode } = useLanguage();
  const { profile, settings, hasCustomSettings } = useSiteData();
  const currentYear = new Date().getFullYear();
  const isNepali = currentCode === 'ne';

  const brandName = isNepali ? 'नवराज बोट' : profile.name;
  const tagline =
    hasCustomSettings && currentCode === 'en'
      ? settings.footerTagline
      : isNepali
        ? 'आधुनिक वेब प्लेटफर्म, स्केलेबल ब्याकेन्ड र व्यावहारिक एआई प्रणालीहरू निर्माण गर्दै।'
        : 'AI Software Engineer & Web Developer crafting fast, resilient web platforms and intelligent software systems.';

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      {/* 3-Layer Wave Transition into Deep Navy Footer */}
      <div
        aria-hidden="true"
        className="relative -mb-px w-full overflow-hidden bg-white leading-none"
      >
        <svg
          viewBox="0 0 1440 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-[44px] w-full sm:h-[64px]"
        >
          <path
            d="M0,48 C280,96 580,10 880,50 C1120,84 1280,22 1440,46 L1440,100 L0,100 Z"
            fill="#003893"
          />
          <path
            d="M0,62 C320,18 640,94 960,54 C1180,26 1320,76 1440,60 L1440,100 L0,100 Z"
            fill="#DC143C"
          />
          <path
            d="M0,74 C260,102 580,46 900,82 C1140,106 1310,64 1440,78 L1440,100 L0,100 Z"
            fill="#0B1D3A"
          />
        </svg>
      </div>

      <footer className="relative overflow-hidden border-t border-white/10 bg-[#0B1D3A] pt-12 pb-10 text-white sm:pt-16 sm:pb-12">
        <RhododendronCluster
          variant="bottom-right"
          size="sm"
          className="absolute -right-10 -bottom-8 opacity-65"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_SMOOTH }}
            className="grid grid-cols-1 gap-10 text-center md:grid-cols-12 md:gap-8 md:text-left"
          >
            {/* Brand Column */}
            <div className="flex flex-col items-center md:col-span-5 md:items-start">
              <a
                href="#top"
                className="inline-flex min-h-[44px] items-center gap-2.5 text-xl font-extrabold tracking-tight text-white transition-colors hover:text-[#FFD5DC]"
              >
                <NBLogo size="sm" />
                <span>{brandName}</span>
              </a>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
                {tagline}
              </p>
            </div>

            {/* Quick Links Column */}
            <nav aria-label="Footer" className="md:col-span-4">
              <h3 className="text-xs font-bold tracking-wider text-[#FFD5DC] uppercase">
                {isNepali ? 'द्रुत लिङ्कहरू' : 'Quick Links'}
              </h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm font-medium text-slate-200 sm:gap-y-1.5">
                <li>
                  <a
                    href="#top"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#FFD5DC]"
                  >
                    {isNepali ? 'गृहपृष्ठ' : 'Home'}
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#FFD5DC]"
                  >
                    {isNepali ? 'परिचय' : 'About'}
                  </a>
                </li>
                <li>
                  <a
                    href="#projects"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#FFD5DC]"
                  >
                    {isNepali ? 'परियोजनाहरू' : 'Projects'}
                  </a>
                </li>
                <li>
                  <a
                    href="#initiatives"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#FFD5DC]"
                  >
                    {isNepali ? 'सीपहरू' : 'Skills'}
                  </a>
                </li>
                <li className="col-span-2 md:col-span-1">
                  <a
                    href="#contact"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#FFD5DC]"
                  >
                    {isNepali ? 'सम्पर्क' : 'Contact'}
                  </a>
                </li>
              </ul>
            </nav>

            {/* Social Profiles Column (44x44px touch targets) */}
            <div className="flex flex-col items-center md:col-span-3 md:items-start">
              <h3 className="text-xs font-bold tracking-wider text-[#FFD5DC] uppercase">
                {isNepali ? 'सम्पर्कमा रहनुहोस्' : 'Connect'}
              </h3>
              <div className="mt-4 flex items-center justify-center gap-3 md:justify-start">
                {profile.githubUrl && (
                  <motion.a
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.94 }}
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-[#DC143C] hover:bg-[#DC143C]"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                  </motion.a>
                )}
                {profile.linkedinUrl && (
                  <motion.a
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.94 }}
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-[#003893] hover:bg-[#003893]"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </motion.a>
                )}
                <motion.a
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.94 }}
                  href={`mailto:${profile.email}`}
                  aria-label={`Email ${profile.name}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white transition-colors hover:border-[#DC143C] hover:bg-[#DC143C]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </motion.a>
              </div>
            </div>
          </motion.div>

          {/* Bottom Attribution & Dynamic Copyright Bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.4, delay: 0.08, ease: EASE_SMOOTH }}
            className="mt-10 flex flex-col items-center gap-4 border-t border-white/15 pt-6 text-center text-xs text-slate-300 md:mt-12 md:flex-row md:justify-between md:text-left"
          >
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-4 md:justify-start">
              <p className="text-sm font-medium text-slate-200">
                Developed by{' '}
                <a
                  href="#top"
                  className="footer-author-shimmer font-bold text-white transition-colors"
                >
                  Navaraj Bot
                </a>
              </p>

              <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                |
              </span>

              <div className="flex items-center gap-2">
                <p>&copy; {currentYear} Navaraj Bot. All rights reserved.</p>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  aria-label="Open admin panel"
                  title="Admin"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400/30 transition-colors duration-200 hover:text-[#FFD5DC]/85 focus-visible:text-[#FFD5DC] focus-visible:outline-none cursor-pointer"
                >
                  <Lock className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleBackToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#FFD5DC] transition-colors hover:border-[#DC143C]/60 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {isNepali ? 'माथि जानुहोस्' : 'Back to top'}
              <ArrowUp
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-1"
                aria-hidden="true"
              />
            </motion.button>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}
