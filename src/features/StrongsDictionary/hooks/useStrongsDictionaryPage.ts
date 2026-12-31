import { useActiveBible } from "@/services/activeBible";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { getRequestLanguage } from "@/services/api";
import { useAuth } from "@/contexts/authContextStore";
import { browseBookWords, searchStrongs, toStrongsWord, type WordsPage } from "../services/strongsDictionaryService";
import { readBrowseCache, writeBrowseCache } from "../services/browseCache";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useLanguage } from "@/components/languages/languageProvider";
import type { BrowsePassage } from "../components/BrowsePassageFields";

export interface ContextualStudy {
  surfaceText: string | null;
  surfaceTextGloss?: string | null;
  surfaceTextOriginal?: string | null;
  displaySurfaceText?: string | null;
  customDefinition: string | null;
  sortOrder: number;
  reference: {
    bookName: string;
    chapter: number;
    verseNumber: number | null;
    verseEnd?: number;
    bibleVersion: string | null;
  } | null;
  themes: string[];
}

export interface StrongsWord {
  strongsNumber: string;
  hasDictionaryEntry?: boolean;
  hebrewWord: string;
  transliteration: string;
  pronunciation: string;
  meaning: string;
  strongsDef: string;
  kjvOccurrences: number;
  language: "hebrew" | "greek";
  bdbEntry?: string;
  relatedWords?: string[];
  contextualStudies?: ContextualStudy[];
  contextualStudyCount?: number;
  nextStudyOffset?: number | null;
  contentLanguage?: string;
  browseBook?: string;
  studyChapter?: number;
  studyVerse?: number;
  verseScoped?: boolean;
}

const SEARCH_PAGE_SIZE = 2;

export function useStrongsDictionaryPage() {
  const { toast } = useToast();
  const { userInfo } = useAuth();
  const savedKey = `strongs-saved:v1:${userInfo?.id || userInfo?.username || "guest"}`;
  // Subscribe to UI-pack changes so the backend prose language is recomputed
  // when an offline pack takes over (until then Google owns English source).
  useLanguage();
  const lang = getRequestLanguage();
  const edition = useActiveBible();
  const [mode, setMode] = useState<"browse" | "verse" | "favorites">("browse");
  const [langFilter, setLangFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { state } = useLocation();
  const [passage, setPassage] = useState<BrowsePassage>(() => {
    const chapter = Number(state?.chapter), verse = Number(state?.verse);
    return typeof state?.book === "string" && Number.isInteger(chapter) && chapter > 0 && Number.isInteger(verse) && verse > 0
      ? { book: state.book, chapter, verse } : { book: "" };
  });
  const [browseWords, setBrowseWords] = useState<StrongsWord[]>([]);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseFailed, setBrowseFailed] = useState(false);
  const [browseCount, setBrowseCount] = useState(0);
  const [browseOffset, setBrowseOffset] = useState<number | null>(null);
  const [browseScope, setBrowseScope] = useState("");
  const [favorites, setFavorites] = useState<StrongsWord[]>([]);
  const [selectedWord, setSelectedWord] = useState<StrongsWord | null>(null);
  const browseAbortRef = useRef<AbortController | null>(null);
  const failedOffset = useRef(0);
  const query = searchQuery.trim();
  const { book, chapter, verse } = passage;
  const scope = JSON.stringify([edition, book, langFilter, lang, query, chapter, verse]);

  const loadBrowse = useCallback(
    async (offset = 0) => {
      const reset = offset === 0;
      if (!reset && browseAbortRef.current) return;
      browseAbortRef.current?.abort();
      const controller = new AbortController();
      browseAbortRef.current = controller;
      failedOffset.current = offset;
      const cacheKey = `page:${edition}:${JSON.stringify(chapter ? [book, langFilter, lang, chapter, verse] : [book, langFilter, lang])}`;
      setBrowseScope(scope);
      setBrowseLoading(true);
      setBrowseFailed(false);
      if (reset) {
        setBrowseWords([]);
        setBrowseCount(0);
        setBrowseOffset(null);
      }
      const publish = (data: WordsPage) => {
        const words = data.data.map(word => ({
          ...toStrongsWord(word, lang, book || undefined), studyChapter: chapter, studyVerse: verse,
        }));
        setBrowseWords(previous => {
          if (reset) return words;
          const existing = new Set(previous.map(word => word.strongsNumber));
          return [...previous, ...words.filter(word => !existing.has(word.strongsNumber))];
        });
        setBrowseCount(data.total);
        setBrowseOffset(data.hasNext && words.length ? data.nextOffset ?? offset + words.length : null);
      };
      const cached = reset && !query ? readBrowseCache<WordsPage>(cacheKey) : undefined;
      if (cached) publish(cached);
      try {
        const data = query && !book
          ? await searchStrongs({ query, language: langFilter, lang, limit: SEARCH_PAGE_SIZE, offset }, controller.signal)
          : await browseBookWords(book, langFilter, lang, offset, controller.signal, book ? { chapter, verse, q: query } : undefined);
        if (controller.signal.aborted) return;
        if (reset && !query) writeBrowseCache(cacheKey, data);
        publish(data);
      } catch {
        if (!controller.signal.aborted) setBrowseFailed(true);
      } finally {
        if (browseAbortRef.current === controller) {
          browseAbortRef.current = null;
          setBrowseLoading(false);
        }
      }
    },
    [edition, book, chapter, verse, langFilter, lang, query, scope],
  );

  useEffect(() => {
    setSelectedWord(null);
    if (mode !== "browse") return;
    const timer = query ? window.setTimeout(() => void loadBrowse(), 300) : undefined;
    if (!query) void loadBrowse();
    const onFocus = () => { if (!query) void loadBrowse(); };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      browseAbortRef.current?.abort();
      browseAbortRef.current = null;
    };
  }, [mode, loadBrowse, query]);

  const loadFavorites = useCallback(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(savedKey) || "[]");
      setFavorites(Array.isArray(saved) ? saved : []);
    } catch {
      setFavorites([]);
    }
  }, [savedKey]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const toggleFavorite = useCallback(
    (word: StrongsWord) => {
      const next = favorites.some(favorite => favorite.strongsNumber === word.strongsNumber)
        ? favorites.filter(favorite => favorite.strongsNumber !== word.strongsNumber)
        : [...favorites, word];
      try {
        localStorage.setItem(savedKey, JSON.stringify(next));
        setFavorites(next);
      } catch {
        toast({ title: tt("Could not save word"), variant: "destructive" });
      }
    },
    [favorites, savedKey, toast],
  );

  const isFavorited = useCallback(
    (num: string) => favorites.some((f) => f.strongsNumber === num),
    [favorites],
  );

  const loadMoreBrowse = () => {
    if (browseScope === scope && browseOffset != null) void loadBrowse(browseOffset);
  };
  const retryBrowse = () => {
    void loadBrowse(failedOffset.current);
  };
  const refresh = () => {
    if (mode === "browse") void loadBrowse();
    if (mode === "favorites") loadFavorites();
  };

  const navigate = useNavigate();
  const goBack = useCallback(() => navigate(-1), [navigate]);

  return { data: {
    goBack,
    mode,
    setMode,
    langFilter,
    setLangFilter,
    searchQuery,
    setSearchQuery,
    passage,
    setPassage,
    browseWords: browseScope === scope ? browseWords : [],
    browseLoading: mode === "browse" && (browseLoading || browseScope !== scope),
    browseFailed: browseScope === scope && browseFailed,
    browseCount,
    browseHasNext: browseScope === scope && browseOffset != null && browseWords.length < browseCount,
    loadMoreBrowse,
    retryBrowse,
    refresh,
    favorites,
    selectedWord,
    setSelectedWord,
    toggleFavorite,
    isFavorited,
  }, actions: {
    setLangFilter, setSearchQuery, setPassage, loadMoreBrowse, setSelectedWord, toggleFavorite,
  } };
}

export type StrongsDictionaryPageModel = ReturnType<typeof useStrongsDictionaryPage>;

/**
 * Flattened view model consumed by the presentation components: the page spreads
 * `data` and `actions` into a single object before passing it down.
 */
export type StrongsDictionaryPageData = StrongsDictionaryPageModel["data"];
