import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import NBLogo from './NBLogo';

interface NavbarProps {
  activeSection: string;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { id: 'architecture', label: 'Architecture', href: '#architecture' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'about', label: 'About', href: '#about' },
] as const;

export default function Navbar({ activeSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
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
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: EASE_SMOOTH }}
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/20 bg-[#061B49]/90 backdrop-blur-xl shadow-[0_10px_30px_-14px_rgba(4,14,38,0.65)]'
          : 'border-b border-white/12 bg-[#5A0616]/70 backdrop-blur-md'
      }`}
    >
      {/* Strict 3-zone top bar: 64px tall (< 8% mobile viewport height) */}
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Back affordance + Single-line brand wordmark */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.history.back()}
            aria-label="Go back"
            title="Back"
            className="inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-white/20 bg-white/[0.07] px-2.5 text-white transition-colors hover:border-white/45 hover:bg-white/15 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 sm:text-lg"
          >
            <NBLogo size="sm" />
            <span>Navaraj Bot</span>
          </a>
        </div>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`group relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                {link.label}
                {isActive ? (
                  <motion.span
                    layoutId="activeNavUnderline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-white"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-white/75 transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single clear Contact action + mobile drawer button */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-[#061B49] whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white/92"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/[0.06] text-white transition-colors hover:bg-white/15 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-driven Nepal Flag progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-[#C41634] via-white to-[#061B49]"
      />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            className="overflow-hidden border-t border-white/15 bg-[#061B49]/95 backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto flex max-w-[1240px] flex-col px-5 py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[46px] items-center justify-between border-b border-white/10 text-base font-medium transition-colors last:border-b-0 ${
                      isActive ? 'text-white' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}

              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-[#061B49] transition-colors hover:bg-white/90"
              >
                Contact
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
