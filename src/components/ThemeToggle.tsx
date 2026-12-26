import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  darkSurface?: boolean;
  mobile?: boolean;
}

export default function ThemeToggle({ darkSurface = false, mobile = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { currentCode } = useLanguage();
  const isDark = theme === 'dark';
  const isNepali = currentCode === 'ne';

  const label = isDark
    ? isNepali
      ? 'लाइट मोडमा स्विच गर्नुहोस्'
      : 'Switch to light mode'
    : isNepali
      ? 'डार्क मोडमा स्विच गर्नुहोस्'
      : 'Switch to dark mode';

  const shortText = isDark
    ? isNepali
      ? 'लाइट मोड'
      : 'Light Mode'
    : isNepali
      ? 'डार्क मोड'
      : 'Dark Mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border transition-colors cursor-pointer ${
        mobile ? 'min-h-[44px] w-full px-4 py-2.5 text-sm font-semibold' : 'h-10 w-10 min-w-10 px-0'
      } ${
        darkSurface
          ? 'border-white/20 bg-white/10 text-white hover:border-white/40 hover:bg-white/20'
          : 'border-border-subtle bg-slate-band text-text-primary hover:border-gold/50 hover:text-gold-btn'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -65, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 65, scale: 0.7 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center justify-center"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-[#FFD166]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
      {mobile && <span>{shortText}</span>}
    </button>
  );
}
