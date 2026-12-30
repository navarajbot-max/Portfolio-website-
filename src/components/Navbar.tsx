import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import NBLogo from './NBLogo';

interface NavbarProps {
  activeSection: string;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { id: 'stats', label: 'Stats', href: '#stats' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export default function Navbar({ activeSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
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
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: EASE_SMOOTH }}
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'border-b border-[#003893]/15 bg-white/95 backdrop-blur-md shadow-[0_6px_20px_-16px_rgba(0,56,147,0.3)]'
          : 'border-b border-[#003893]/10 bg-white/88 backdrop-blur-sm'
      }`}
    >
      {/* Strict 3-zone top bar: 64px height */}
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-[#003893] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 sm:text-lg"
        >
          <NBLogo size="sm" />
          <span>Navaraj Bot</span>
        </a>

        {/* Zone 2: 4 clean single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                data-scroll-anchor={link.id === 'about' ? 'nav-about' : undefined}
                className={`group relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#DC143C]' : 'text-[#003893]/80 hover:text-[#003893]'
                }`}
              >
                {link.label}
                {isActive ? (
                  <motion.span
                    layoutId="activeNavUnderline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#DC143C]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[#DC143C] transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary Crimson CTA + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-lg bg-[#DC143C] px-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_8px_18px_-8px_rgba(220,20,60,0.5)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#B01030]"
          >
            Let&apos;s Talk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#003893]/20 text-[#003893] transition-colors hover:bg-[#003893]/5 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked Crimson Red progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-[#003893] via-[#DC143C] to-[#DC143C]"
      />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_SMOOTH }}
            className="overflow-hidden border-t border-[#003893]/12 bg-white md:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto flex max-w-[1200px] flex-col px-5 py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[46px] items-center justify-between border-b border-[#003893]/10 text-base font-medium transition-colors last:border-b-0 ${
                      isActive ? 'text-[#DC143C]' : 'text-[#003893] hover:text-[#DC143C]'
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}

              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#DC143C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#B01030]"
              >
                Let&apos;s Talk
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
