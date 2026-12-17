import { activeBible } from "@/services/activeBible";
import api from "@/services/api";
import type { ContextualStudy, StrongsWord } from "../hooks/useStrongsDictionaryPage";

export interface StrongsSearchParams {
  query: string;
  language?: string;
  lang: string;
  limit: number;
  offset: number;
}

interface EntryDto {
  strongsId: string;
  originalWord?: string;
  transliteration?: string;
  pronunciation?: string;
  shortDefinition?: string;
  fullDefinition?: string;
  usageCount?: number;
  language?: string;
  adminExplanation?: string;
  hasDictionaryEntry?: boolean;
  contextualStudies?: ContextualStudy[];
  contextualStudyCount?: number;
  nextStudyOffset?: number | null;
  contentLanguage?: string;
}

export interface WordsPage {
  data: EntryDto[];
  total: number;
  hasNext: boolean;
  nextOffset?: number | null;
  contentLanguage: string;
}

type Envelope<T> = { returnCode: number; returnData?: T; returnMessage?: string };

export function toStrongsWord(word: EntryDto, contentLanguage: string, browseBook?: string): StrongsWord {
  return {
    strongsNumber: word.strongsId, hasDictionaryEntry: word.hasDictionaryEntry,
    hebrewWord: word.originalWord || "", transliteration: word.transliteration || "",
    pronunciation: word.pronunciation || "", meaning: word.shortDefinition || "",
    strongsDef: word.fullDefinition || word.shortDefinition || "",
    kjvOccurrences: word.usageCount || 0, language: word.language?.toLowerCase() === "greek" ? "greek" : "hebrew",
    bdbEntry: word.adminExplanation || undefined, contextualStudies: word.contextualStudies || [],
    contextualStudyCount: word.contextualStudyCount, nextStudyOffset: word.nextStudyOffset,
    contentLanguage, browseBook,
  };
}

const translatedPage = (response: Envelope<WordsPage>, lang: string) => {
  const page = response.returnData;
  if (response.returnCode !== 200 || page?.contentLanguage !== lang || !Array.isArray(page.data) ||
    page.data.some(word => word.contentLanguage && word.contentLanguage !== lang)) {
    throw new Error(response.returnMessage || "Strong’s translation is incomplete");
  }
  return page;
};

export async function browseBookWords(book: string, language: string, lang: string, offset: number, signal: AbortSignal,
  passage?: { chapter?: number; verse?: number; q?: string }) {
  const path = book ? `/strongs/book-words/${encodeURIComponent(book)}` : "/strongs/random-words";
  const { data } = await api.get<Envelope<WordsPage>>(path, {
    params: { translation: activeBible(), language, lang, offset, limit: 6, view: passage ? "study" : "preview", ...passage }, signal,
  });
  return translatedPage(data, lang);
}

export async function browseWordDetails(id: string, bookName: string | undefined, lang: string, studyOffset: number, signal: AbortSignal,
  chapter?: number, verse?: number) {
  const { data } = await api.get<Envelope<EntryDto>>(`/strongs/${encodeURIComponent(id)}`, {
    params: { translation: activeBible(), bookName, lang, studyOffset, chapter, verse }, signal,
  });
  if (data.returnCode !== 200 || data.returnData?.contentLanguage !== lang) {
    throw new Error(data.returnMessage || "Strong’s translation is incomplete");
  }
  return { ...toStrongsWord(data.returnData, lang, bookName), studyChapter: chapter, studyVerse: verse };
}

export async function getVerseWords(bookName: string, chapter: number, verseNumber: number, lang: string) {
  const { data } = await api.post<Envelope<{ strongs: EntryDto | null; surfaceText: string }[]>>("/strongs/verse-words", {
    bookName, chapter, verseNumber, lang, translation: activeBible(),
  });
  if (data.returnCode !== 200 || !Array.isArray(data.returnData)) throw new Error("Could not load verse words");
  return data.returnData.flatMap(row => row.strongs
    ? [{ ...toStrongsWord(row.strongs, lang, bookName), verseSurface: row.surfaceText }]
    : []);
}

const recentSearches = new Map<string, { expiresAt: number; page: WordsPage }>();
const SEARCH_CACHE_TTL = 15_000;

export async function searchStrongs({
  query,
  language,
  lang,
  limit,
  offset,
}: StrongsSearchParams, signal: AbortSignal) {
  const key = JSON.stringify({
    translation: activeBible(),
    query: query.trim().toLowerCase(),
    language: language || "all",
    lang,
    limit,
    offset,
  });

  const cached = recentSearches.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.page;
  }

  const term = query.trim();
  let page: WordsPage;
  if (/^[HG]\d+[A-Z]?$/i.test(term)) {
    // Use a paged lookup so heavily annotated entries stay small.
    const { data } = await api.get<Envelope<EntryDto>>(`/strongs/${term.toUpperCase()}`, {
      params: { translation: activeBible(), lang, studyOffset: 0 }, signal,
    });
    const entry = data.returnData;
    if (data.returnCode !== 404 && (data.returnCode !== 200 || entry?.contentLanguage !== lang)) {
      throw new Error(data.returnMessage || "Could not search words");
    }
    const matches = data.returnCode === 200 && entry &&
      (!language || language === "all" || language.toLowerCase() === entry.language?.toLowerCase());
    page = { data: matches && offset === 0 ? [entry] : [], total: matches ? 1 : 0, hasNext: false, contentLanguage: lang };
  } else {
    const { data } = await api.get<Envelope<WordsPage>>("/strongs/search", {
      params: { translation: activeBible(), q: term, language, lang, limit, offset }, signal,
    });
    page = translatedPage(data, lang);
  }
  recentSearches.set(key, { expiresAt: Date.now() + SEARCH_CACHE_TTL, page });
  if (recentSearches.size > 40) recentSearches.delete(recentSearches.keys().next().value!);
  return page;
}
