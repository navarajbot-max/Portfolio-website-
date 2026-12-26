import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  BUILT_IN_LANGUAGES,
  ENGLISH_BUNDLE,
  type LanguageOption,
  PARTIAL_TRANSLATIONS,
  type TranslationBundle,
} from '../data/translations';

const STORAGE_LANG_KEY = 'navaraj_portfolio_lang';
const STORAGE_CUSTOM_PREFIX = 'navaraj_portfolio_custom_tr_';

interface LanguageContextValue {
  currentCode: string;
  currentLabel: string;
  shortCode: string;
  isRtl: boolean;
  isAutoDetected: boolean;
  isTranslating: boolean;
  translationError: string | null;
  t: TranslationBundle;
  languages: LanguageOption[];
  selectLanguage: (code: string) => void;
  translateCustomLanguage: (languageName: string) => Promise<boolean>;
  clearError: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function deepMergeBundle<T>(base: T, override: unknown): T {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  if (Array.isArray(base)) {
    return base;
  }
  const result = { ...(base as Record<string, unknown>) };
  const patch = override as Record<string, unknown>;
  for (const key of Object.keys(result)) {
    const baseVal = result[key];
    const patchVal = patch[key];
    if (patchVal === undefined || patchVal === null) continue;
    if (Array.isArray(baseVal)) {
      if (Array.isArray(patchVal) && patchVal.length > 0) {
        result[key] = patchVal;
      }
    } else if (typeof baseVal === 'object' && baseVal !== null) {
      result[key] = deepMergeBundle(baseVal, patchVal);
    } else if (typeof patchVal === typeof baseVal) {
      result[key] = patchVal;
    }
  }
  return result as T;
}

function detectBrowserLanguage(): string | null {
  if (typeof navigator === 'undefined') return null;
  const preferred = navigator.languages?.[0] || navigator.language || '';
  const base = preferred.toLowerCase().split('-')[0];
  if (base && base !== 'en' && PARTIAL_TRANSLATIONS[base]) {
    return base;
  }
  return null;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [currentCode, setCurrentCode] = useState<string>('en');
  const [currentLabel, setCurrentLabel] = useState<string>('English');
  const [shortCode, setShortCode] = useState<string>('EN');
  const [isRtl, setIsRtl] = useState<boolean>(false);
  const [isAutoDetected, setIsAutoDetected] = useState<boolean>(false);
  const [bundle, setBundle] = useState<TranslationBundle>(ENGLISH_BUNDLE);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const applyDocumentDirection = useCallback((code: string, rtl: boolean) => {
    document.documentElement.lang = code;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  }, []);

  const selectLanguage = useCallback(
    (code: string) => {
      const option = BUILT_IN_LANGUAGES.find((lang) => lang.code === code);
      if (!option) return;

      const selectedBundle = PARTIAL_TRANSLATIONS[code] || ENGLISH_BUNDLE;
      setCurrentCode(option.code);
      setCurrentLabel(option.nativeLabel);
      setShortCode(option.shortCode);
      setIsRtl(Boolean(option.isRtl));
      setBundle(selectedBundle);
      setIsAutoDetected(false);
      setTranslationError(null);
      applyDocumentDirection(option.code, Boolean(option.isRtl));

      try {
        localStorage.setItem(STORAGE_LANG_KEY, option.code);
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    },
    [applyDocumentDirection],
  );

  // Restore saved preference or auto-detect visitor's browser language on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && PARTIAL_TRANSLATIONS[saved]) {
        const option = BUILT_IN_LANGUAGES.find((l) => l.code === saved)!;
        setCurrentCode(option.code);
        setCurrentLabel(option.nativeLabel);
        setShortCode(option.shortCode);
        setIsRtl(Boolean(option.isRtl));
        setBundle(PARTIAL_TRANSLATIONS[saved]);
        applyDocumentDirection(option.code, Boolean(option.isRtl));
        return;
      }

      if (saved && saved.startsWith('custom:')) {
        const customName = saved.slice(7);
        const cachedRaw = localStorage.getItem(`${STORAGE_CUSTOM_PREFIX}${customName.toLowerCase()}`);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as { bundle: TranslationBundle; isRtl: boolean };
          setCurrentCode(saved);
          setCurrentLabel(customName);
          setShortCode(customName.slice(0, 2).toUpperCase());
          setIsRtl(Boolean(parsed.isRtl));
          setBundle(deepMergeBundle(ENGLISH_BUNDLE, parsed.bundle));
          applyDocumentDirection('auto', Boolean(parsed.isRtl));
          return;
        }
      }
    } catch {
      // Proceed to auto-detect
    }

    const detected = detectBrowserLanguage();
    if (detected) {
      const option = BUILT_IN_LANGUAGES.find((l) => l.code === detected);
      if (option) {
        setCurrentCode(option.code);
        setCurrentLabel(option.nativeLabel);
        setShortCode(option.shortCode);
        setIsRtl(Boolean(option.isRtl));
        setBundle(PARTIAL_TRANSLATIONS[detected]);
        setIsAutoDetected(true);
        applyDocumentDirection(option.code, Boolean(option.isRtl));
      }
    }
  }, [applyDocumentDirection]);

  const translateCustomLanguage = useCallback(
    async (languageName: string): Promise<boolean> => {
      const cleaned = languageName.trim();
      if (!cleaned) return false;

      // Match against built-in languages first for instant zero-latency switch
      const matchedBuiltIn = BUILT_IN_LANGUAGES.find(
        (lang) =>
          lang.label.toLowerCase() === cleaned.toLowerCase() ||
          lang.nativeLabel.toLowerCase() === cleaned.toLowerCase() ||
          lang.code.toLowerCase() === cleaned.toLowerCase(),
      );
      if (matchedBuiltIn) {
        selectLanguage(matchedBuiltIn.code);
        return true;
      }

      // Check local cache for previously translated custom language
      const cacheKey = `${STORAGE_CUSTOM_PREFIX}${cleaned.toLowerCase()}`;
      try {
        const cachedRaw = localStorage.getItem(cacheKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as { bundle: TranslationBundle; isRtl: boolean };
          setCurrentCode(`custom:${cleaned}`);
          setCurrentLabel(cleaned);
          setShortCode(cleaned.slice(0, 2).toUpperCase());
          setIsRtl(Boolean(parsed.isRtl));
          setBundle(deepMergeBundle(ENGLISH_BUNDLE, parsed.bundle));
          setIsAutoDetected(false);
          setTranslationError(null);
          applyDocumentDirection('auto', Boolean(parsed.isRtl));
          localStorage.setItem(STORAGE_LANG_KEY, `custom:${cleaned}`);
          return true;
        }
      } catch {
        // Proceed to live translation request
      }

      setIsTranslating(true);
      setTranslationError(null);

      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage: cleaned,
            sourceBundle: ENGLISH_BUNDLE,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || 'Translation request failed.');
        }

        const translatedBundle = deepMergeBundle(ENGLISH_BUNDLE, data.bundle);
        const rtlFlag = Boolean(data.isRtl);

        setCurrentCode(`custom:${cleaned}`);
        setCurrentLabel(cleaned);
        setShortCode(cleaned.slice(0, 2).toUpperCase());
        setIsRtl(rtlFlag);
        setBundle(translatedBundle);
        setIsAutoDetected(false);
        applyDocumentDirection('auto', rtlFlag);

        try {
          localStorage.setItem(cacheKey, JSON.stringify({ bundle: translatedBundle, isRtl: rtlFlag }));
          localStorage.setItem(STORAGE_LANG_KEY, `custom:${cleaned}`);
        } catch {
          // Ignore quota issues
        }
        return true;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to translate into that language right now.';
        setTranslationError(message);
        return false;
      } finally {
        setIsTranslating(false);
      }
    },
    [applyDocumentDirection, selectLanguage],
  );

  const clearError = useCallback(() => setTranslationError(null), []);

  return (
    <LanguageContext.Provider
      value={{
        currentCode,
        currentLabel,
        shortCode,
        isRtl,
        isAutoDetected,
        isTranslating,
        translationError,
        t: bundle,
        languages: BUILT_IN_LANGUAGES,
        selectLanguage,
        translateCustomLanguage,
        clearError,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
