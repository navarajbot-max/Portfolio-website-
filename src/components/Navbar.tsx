import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import NBLogo from './NBLogo';
import ThemeToggle from './ThemeToggle';

interface NavbarProps {
  activeSection: string;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function Navbar({ activeSection }: NavbarProps) {
  const { currentCode } = useLanguage();
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDarkHeader = !scrolled || theme === 'dark';

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const isNepali = currentCode === 'ne';

  const navLinks = [
    { id: 'top', label: isNepali ? 'गृहपृष्ठ' : 'Home', href: '#top' },
    { id: 'about', label: isNepali ? 'परिचय' : 'About', href: '#about' },
    { id: 'projects', label: isNepali ? 'परियोजनाहरू' : 'Projects', href: '#projects' },
    { id: 'initiatives', label: isNepali ? 'सीपहरू' : 'Skills', href: '#initiatives' },
    { id: 'contact', label: isNepali ? 'सम्पर्क' : 'Contact', href: '#contact' },
  ];

  const brandText = isNepali ? 'नवराज बोट' : 'Navaraj Bot';
  const hireLabel = isNepali ? 'सम्पर्क गर्नुहोस्' : 'Hire Me';
  const backLabel = isNepali ? 'फर्कनुहोस्' : 'Back';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_SMOOTH }}
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled
          ? 'bg-surface/95 text-text-primary shadow-[0_2px_18px_-6px_rgba(11,29,58,0.16)] border-b border-border-subtle/70 backdrop-blur-md'
          : 'bg-[#0B1D3A] text-white'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-8 lg:px-10">
        {/* Left Zone: Sticky Top-Left Back Button + Personal Monogram & Wordmark */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => window.history.back()}
            aria-label={backLabel}
            title={backLabel}
            className={`group inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:px-3 ${
              isDarkHeader
                ? 'border-white/20 bg-white/10 text-white hover:border-white/40 hover:bg-white/20'
                : 'border-border-subtle bg-slate-band text-text-primary hover:border-emerald-deep/40 hover:bg-gold-soft hover:text-emerald-deep'
            }`}
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>

          <a
            href="#top"
            className={`inline-flex min-h-[44px] items-center gap-2.5 text-base font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-colors sm:text-lg ${
              isDarkHeader
                ? 'text-white hover:text-[#FFD5DC]'
                : 'text-text-primary hover:text-emerald-deep'
            }`}
          >
            <NBLogo size="sm" />
            <span>{brandText}</span>
          </a>
        </div>

        {/* Center Zone: 5 Primary Navigation Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive =
              activeSection === link.id || (link.id === 'top' && !activeSection);
            return (
              <a
                key={link.id}
                href={link.href}
                className={`group relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isDarkHeader
                    ? isActive
                      ? 'text-white'
                      : 'text-slate-200 hover:text-white'
                    : isActive
                      ? 'text-emerald-deep'
                      : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
                {isActive ? (
                  <motion.span
                    layoutId="activeNavUnderline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#DC143C]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-[#DC143C]/85 transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Zone: Theme Toggle + Language Switcher + Crimson Hire Me CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          <ThemeToggle darkSurface={isDarkHeader} />

          <div className="hidden sm:block">
            <LanguageSwitcher darkSurface={isDarkHeader} />
          </div>

          <motion.a
            href="#contact"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#DC143C] px-5 py-2.5 text-xs font-bold tracking-wide text-white whitespace-nowrap shrink-0 shadow-sm transition-colors hover:bg-[#B01030] hover:shadow-md"
          >
            {hireLabel}
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors lg:hidden cursor-pointer ${
              isDarkHeader
                ? 'text-white hover:bg-white/12'
                : 'text-text-primary hover:bg-slate-band'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Subtle Nepal Crimson-to-Royal-Blue Scroll Progress Line */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[3px] w-full bg-gradient-to-r from-[#DC143C] via-[#003893] to-[#DC143C]"
      />

      {/* Mobile Hamburger Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="overflow-hidden border-t border-white/15 bg-[#0B1D3A] text-white lg:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col px-5 py-4">
              {navLinks.map((link) => {
                const isActive =
                  activeSection === link.id || (link.id === 'top' && !activeSection);
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[46px] items-center justify-between border-b border-white/10 text-base font-semibold transition-colors last:border-b-0 ${
                      isActive ? 'text-[#FFD5DC]' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-6 rounded-full bg-[#DC143C]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}

              <div className="mt-4 flex flex-col gap-2.5">
                <ThemeToggle darkSurface mobile />
                <LanguageSwitcher darkSurface mobile />
              </div>

              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#DC143C] px-5 py-2.5 text-sm font-bold tracking-wide text-white transition-colors hover:bg-[#B01030]"
              >
                {hireLabel}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
