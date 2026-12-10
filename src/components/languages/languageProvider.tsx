import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import {
  SUPPORTED_LANGUAGES as SUPPORTED_LANGUAGE_CODES,
  LANGUAGE_NAMES,
  type Language,
  type Translations,
} from './type';
import { isRtlLanguage } from './localeUtils';
import en from './en.json';
import { tt } from './hardcodedTranslate';
import { getPublicPackState, subscribePublicPacks, syncPublicPack, getPackedUiDictionary } from '@/services/publicReadingPacks';
import { setDisplayLanguage } from '@/services/numberLocale/format';
import {
  applyGoogleLanguage,
  primeGoogleLanguage,
  GOOGLE_TRANSLATE_ELEMENT_ID,
  loadGoogleTranslate,
  waitForGoogleTranslation,
} from './googleTranslate';

const STORAGE_KEY = 'exegesis-language';
const ENGLISH_TRANSLATIONS = en as unknown as Translations;
const SUPPORTED_LANGUAGES = [...SUPPORTED_LANGUAGE_CODES];

interface LanguageContextType {
  lang: Language;
  /** Installed authored copy, with English fallback for uncovered strings. */
  t: Translations;
  isRtl: boolean;
  isLoading: boolean;
  translationError: string | null;
  retryTranslation: () => void;
  setLanguage: (lang: Language) => Promise<void>;
  supportedLanguages: Language[];
  tt: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

function isSupportedLanguage(value: string): value is Language {
  return (SUPPORTED_LANGUAGE_CODES as readonly string[]).includes(value);
}

function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isSupportedLanguage(stored)) return stored;
  } catch { /* localStorage unavailable */ }

  if (typeof navigator !== 'undefined') {
    const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const browserLocale of browserLanguages) {
      const browserLanguage = browserLocale?.split('-')[0] ?? '';
      if (isSupportedLanguage(browserLanguage)) return browserLanguage;
    }
  }
  return 'en';
}

interface Props {
  children: ReactNode;
}

export const LanguageProvider: React.FC<Props> = ({ children }) => {
  const location = useLocation();
  const [lang, setLang] = useState<Language>(() => {
    const initial = getInitialLanguage();
    document.documentElement.lang = initial;
    document.documentElement.dir = isRtlLanguage(initial) ? 'rtl' : 'ltr';
    primeGoogleLanguage(initial);
    return initial;
  });
  const [startupReady, setStartupReady] = useState(() => lang === 'en' || !!getPublicPackState('ui', lang).pack);
  const appRef = useRef<HTMLDivElement>(null);
  const [startupFailed, setStartupFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(lang !== 'en');
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const timers = useRef<number[]>([]);
  const googleStarted = useRef(false);
  const reloadPending = useRef(false);
  const isRtl = isRtlLanguage(lang);
  // Display-only digit selection; module state is synchronous so the first
  // render already uses the persisted language rather than an English frame.
  setDisplayLanguage(lang);
  const uiState = useSyncExternalStore(subscribePublicPacks, () => getPublicPackState('ui', lang));
  const installed = !!uiState.pack;
  const translations = useMemo(() => {
    // Google owns its mutated text until the user explicitly reloads. Do not
    // replace that tree with installed translations during form entry.
    if (googleStarted.current) return ENGLISH_TRANSLATIONS;
    const dictionary = getPackedUiDictionary(lang);
    const localize = (value: unknown): unknown => {
      if (typeof value === 'string') return dictionary.get(value) ?? value;
      if (Array.isArray(value)) return value.map(localize);
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, text]) => [key, localize(text)]));
      return value;
    };
    return localize(ENGLISH_TRANSLATIONS) as Translations;
  }, [lang, uiState.pack]);

  useEffect(() => {
    // UI copy is intentionally downloadable before login/guest entry.
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage disabled */ }
    void syncPublicPack('ui', lang, attempt > 0);
    // Number mappings are tiny public display metadata and start before login.
    void syncPublicPack('numbers', lang, attempt > 0);
    const retry = () => { void syncPublicPack('ui', lang, true); };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [lang, attempt]);

  const syncGoogleLanguage = useCallback((target: Language) => {
    // Google creates its selector asynchronously; retry briefly for route and
    // Suspense-rendered content without exposing its default UI.
    timers.current.forEach(window.clearTimeout);
    timers.current = [0, 150, 500, 1200].map((delay) =>
      window.setTimeout(() => applyGoogleLanguage(target), delay));
  }, []);

  useEffect(() => () => { timers.current.forEach(window.clearTimeout); }, []);

  useEffect(() => {
    let active = true;
    setTranslationError(null);
    if (installed) {
      timers.current.forEach(window.clearTimeout);
      // Installing a pack must not silently reload an unfinished form.
      if (googleStarted.current) {
        setTranslationError(tt('Translations are ready. Save your work, then reload to use them.'));
        setIsLoading(false);
        setStartupReady(true);
        return;
      }
      applyGoogleLanguage('en');
      setIsLoading(false);
      setStartupFailed(false);
      setStartupReady(true);
      return;
    }
    if (lang === 'en') {
      applyGoogleLanguage('en');
      setIsLoading(false);
      setStartupFailed(false);
      setStartupReady(true);
      return;
    }
    if (uiState.stage !== 'failed') return;
    setIsLoading(true);
    loadGoogleTranslate(lang)
      .then(async () => {
        if (!active) return;
        googleStarted.current = true;
        const translationStarted = waitForGoogleTranslation(appRef.current ?? document.body);
        applyGoogleLanguage(lang);
        await translationStarted;
        if (!active) return;
        syncGoogleLanguage(lang);
        setStartupFailed(false);
        setStartupReady(true);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('[Google Translate]', error);
        if (active) {
          setIsLoading(false);
          setStartupFailed(true);
          setTranslationError(tt('Translation is temporarily unavailable.'));
        }
      });
    return () => { active = false; };
  }, [lang, attempt, syncGoogleLanguage, installed, uiState.stage]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    if (!installed && uiState.stage === 'failed') syncGoogleLanguage(lang);
  }, [lang, isRtl, location.pathname, syncGoogleLanguage, installed, uiState.stage]);

  const setLanguage = useCallback(async (newLang: Language) => {
    if (newLang === lang || reloadPending.current) return;
    setStartupReady(false);
    setStartupFailed(false);
    setTranslationError(null);
    setIsLoading(true);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch { /* localStorage unavailable */ }
    setLang(newLang);

    // React-owned installed copy can switch in place without losing forms.
    // A reload is only needed after the external widget has mutated the DOM.
    if (googleStarted.current) {
      reloadPending.current = true;
      applyGoogleLanguage('en');
      // Let the localized loading overlay paint before the full-page reload.
      window.setTimeout(() => window.location.reload(), 50);
    }
  }, [lang]);

  const retryTranslation = useCallback(() => {
    setStartupFailed(false);
    setStartupReady(false);
    setIsLoading(true);
    if (googleStarted.current && installed) {
      reloadPending.current = true;
      window.location.reload();
      return;
    }
    setAttempt(value => value + 1);
  }, [installed]);

  const continueInEnglish = useCallback(() => {
    try { localStorage.setItem(STORAGE_KEY, 'en'); } catch { /* storage unavailable */ }
    window.location.reload();
  }, []);

  const value = useMemo<LanguageContextType>(() => ({
    lang,
    t: translations,
    isRtl,
    isLoading,
    translationError,
    retryTranslation,
    setLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    tt,
  }), [lang, translations, isRtl, isLoading, translationError, retryTranslation, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      <div id={GOOGLE_TRANSLATE_ELEMENT_ID} aria-hidden="true" />
      {!startupReady && (
        <div lang={lang} dir={isRtl ? 'rtl' : 'ltr'} translate="no" className="fixed inset-0 z-[10000] flex items-center justify-center bg-background px-6 text-foreground" role="status" aria-live="polite" aria-busy={!startupFailed}>
          <div className="w-full max-w-sm text-center">
            <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {startupFailed ? <span className="text-xl font-bold">!</span> : <LoaderCircle className="size-7 animate-spin" aria-hidden="true" />}
            </div>
            <h1 className="text-xl font-bold">{LANGUAGE_NAMES[lang]}</h1>
            {startupFailed && <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button type="button" onClick={retryTranslation} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                <RefreshCw className="size-4" aria-hidden="true" />
                {tt('Retry translation')}
              </button>
              <button type="button" onClick={continueInEnglish} className="min-h-11 rounded-md border px-4 py-2 text-sm font-semibold">{LANGUAGE_NAMES.en}</button>
            </div>}
          </div>
        </div>
      )}
      {translationError && startupReady && (
        <div role="status" className="border-b border-border bg-background px-4 py-2 text-center text-sm text-foreground">
          <span>{translationError}</span>{' '}
          <button type="button" onClick={retryTranslation} className="font-semibold underline">{tt('Retry translation')}</button>
        </div>
      )}
      <div
        ref={appRef}
        data-testid="localized-app"
        aria-hidden={!startupReady}
        aria-busy={!startupReady}
        style={{ visibility: startupReady ? 'visible' : 'hidden' }}
      >
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('[useLanguage] Must be used within a <LanguageProvider>');
  return ctx;
};
