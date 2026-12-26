import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Globe,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageSwitcherProps {
  /** Use light-on-dark styling when navbar sits over navy hero */
  darkSurface?: boolean;
  /** Render full-width inside mobile drawer */
  mobile?: boolean;
}

export default function LanguageSwitcher({
  darkSurface = false,
  mobile = false,
}: LanguageSwitcherProps) {
  const {
    currentCode,
    currentLabel,
    shortCode,
    isTranslating,
    translationError,
    t,
    languages,
    selectLanguage,
    translateCustomLanguage,
    clearError,
  } = useLanguage();

  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelectBuiltIn = (code: string) => {
    selectLanguage(code);
    setCustomInput('');
    setOpen(false);
  };

  const handleCustomSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customInput.trim() || isTranslating) return;
    const ok = await translateCustomLanguage(customInput);
    if (ok) {
      setCustomInput('');
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={mobile ? 'relative w-full' : 'relative shrink-0'}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          clearError();
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`${t.nav.languageLabel}: ${currentLabel}`}
        className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
          mobile ? 'w-full justify-between px-4 py-2.5 text-sm' : ''
        } ${
          darkSurface
            ? 'border-gold/40 bg-white/8 text-white hover:border-gold-light hover:bg-white/14'
            : 'border-border-subtle bg-slate-band text-espresso hover:border-gold hover:bg-surface'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          {isTranslating ? (
            <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          ) : (
            <Globe className={`h-4 w-4 ${darkSurface ? 'text-gold-light' : 'text-gold-btn'}`} aria-hidden="true" />
          )}
          <span>{mobile ? currentLabel : shortCode}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t.nav.languageLabel}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`z-50 mt-2 rounded-2xl border border-border-subtle bg-surface p-4 text-espresso shadow-[var(--shadow-floating)] ${
              mobile
                ? 'relative w-full'
                : 'absolute end-0 top-full w-[300px] sm:w-[320px]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border-subtle">
              <p className="text-xs font-bold text-espresso uppercase tracking-wide">
                {t.nav.languageLabel}
              </p>
              {currentCode !== 'en' && (
                <button
                  type="button"
                  onClick={() => handleSelectBuiltIn('en')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-btn hover:text-gold-hover cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {t.nav.resetEnglish}
                </button>
              )}
            </div>

            {/* Instant Built-In Language Grid */}
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {languages.map((lang) => {
                const isSelected = currentCode === lang.code;
                return (
                  <motion.button
                    key={lang.code}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSelectBuiltIn(lang.code)}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-deep text-white'
                        : 'bg-slate-band text-espresso hover:bg-gold-soft hover:text-emerald-deep'
                    }`}
                  >
                    <span className="truncate">{lang.nativeLabel}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-gold-light" aria-hidden="true" />}
                  </motion.button>
                );
              })}
            </div>

            {/* Translate to Any Custom Language via AI */}
            <form onSubmit={handleCustomSubmit} className="mt-3.5 border-t border-border-subtle pt-3">
              <label htmlFor="custom-lang-input" className="block text-[11px] font-medium text-text-secondary">
                {t.nav.customHelper}
              </label>
              <div className="mt-2 flex items-center gap-1.5">
                <input
                  id="custom-lang-input"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  disabled={isTranslating}
                  className="min-w-0 flex-1 rounded-lg border border-border-subtle bg-slate-band px-2.5 py-2 text-xs text-espresso placeholder:text-text-muted/75 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 disabled:opacity-60"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.95 }}
                  disabled={isTranslating || !customInput.trim()}
                  className="inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1 rounded-lg bg-gold-btn px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-gold-hover disabled:opacity-50 cursor-pointer"
                >
                  {isTranslating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    t.nav.customTranslateBtn
                  )}
                </motion.button>
              </div>

              {isTranslating && (
                <p className="mt-2 text-[11px] font-medium text-emerald-deep">
                  {t.nav.translatingText}
                </p>
              )}

              {translationError && (
                <p className="mt-2 flex items-start gap-1.5 text-[11px] font-medium text-gold-hover">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{translationError}</span>
                </p>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
