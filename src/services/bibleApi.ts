import api from "./api";
import { isOnlineBible } from './onlineBible';
import { getPackedBooks, hydratePublicPack } from './publicReadingPacks';
import { loadOfflineBible, loadBibleCatalog, storeBibleCatalog } from './offlineBibles';

export interface Translation {
  id: string;
  name: string;
  shortName: string;
  year?: string | null;
  language?: string | null;
  languageName?: string | null;
  description: string | null;
  copyright: string | null;
  link: string | null;
  isFree?: boolean;
  /**
   * Licence of the text: 'public-domain', 'attribution' or 'permission'.
   * `attribution` and `permission` texts must show `attribution` to the user.
   */
  license?: string | null;
  /** The credit line that must be displayed for this translation. */
  attribution?: string | null;
  /** Where the text came from. */
  source?: string | null;
  /** Whether the text may be redistributed by the platform. */
  redistributable?: boolean;
}

export interface BibleBook {
  bookNumber: number;
  bookName: string;
  testament: string;
  chaptersCount: number;
  totalVerses: number;
}

export interface Chapter {
  chapterNumber: number;
  versesCount: number;
}

export interface Verse {
  verseNumber: number;
  /** Alias for verseNumber — used by Lab components */
  verse?: number;
  text: string;
}

export interface VerseData {
  bookNumber: number;
  bookName: string;
  chapterNumber: number;
  verses: Verse[];
}

export interface SearchResult {
  bookNumber: number;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BookChapterData {
  bookNumber: number;
  bookName: string;
  chapters: Chapter[];
}

export interface BookInfo {
  bookNumber: number;
  bookName: string;
  testament: string;
  chaptersCount: number;
  totalVerses: number;
}

export interface BookWithMaxChapter extends BookInfo {
  maxChapter: number;
}

export interface BookNames {
  [key: number]: string;
}

export interface ChapterVerseData {
  copyright?: string;
  fumsToken?: string;
  bookNumber: number;
  bookName: string;
  chapterNumber: number;
  verses: Verse[];
}

/** Section heading within a chapter (e.g. "The Garden of Eden" at Genesis 2:4). */
export interface ChapterHeading {
  verse: number;
  heading: string;
}

const BASE_URL = "/translations";

const offlineEdition = (id: string) => isOnlineBible(id) ? null : loadOfflineBible(id);

export const bibleApi = {
  getTranslations: async (language?: string): Promise<Translation[]> => {
    const langParam = language ? `?language=${encodeURIComponent(language)}` : '';
    try {
      const response = await api.get(`${BASE_URL}/catalog${langParam}`);
      if (response.data.success && Array.isArray(response.data.data)) {
        if (!language) void storeBibleCatalog(response.data.data);
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch translations');
    } catch (error) {
      const catalog = await loadBibleCatalog();
      if (catalog.length) return language ? catalog.filter(item => item.language === language) : catalog;
      throw error;
    }
  },

  getTranslation: async (translationId: string): Promise<Translation> => {
    const response = await api.post(`${BASE_URL}/${translationId}`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch translation");
  },

  getBooks: async (translationId: string): Promise<BookInfo[]> => {
    await hydratePublicPack('books', 'en');
    const packed = getPackedBooks(translationId);
    if (packed) return packed;
    const response = await api.post(`${BASE_URL}/${translationId}/books`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch books");
  },

  getBooksWithMaxChapters: async (translationId: string): Promise<BookWithMaxChapter[]> => {
    await hydratePublicPack('books', 'en');
    const packed = getPackedBooks(translationId);
    if (packed) return packed;
    const response = await api.post(`${BASE_URL}/${translationId}/books-with-max`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch books with max chapters");
  },

  getBookNames: async (): Promise<BookNames> => {
    const response = await api.get(`${BASE_URL}/books/names`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch book names");
  },

  getChapters: async (
    translationId: string,
    bookName: string
  ): Promise<BookChapterData> => {
    const offline = await offlineEdition(translationId);
    if (offline) {
      const rows = offline.filter(row => row.bookName === bookName);
      if (!rows.length) throw new Error('Book is not included in the downloaded edition');
      return { bookNumber: rows[0].bookNumber, bookName, chapters: rows.map(row => ({ chapterNumber: row.chapterNumber, versesCount: row.verses.length })) };
    }
    const response = await api.post(`${BASE_URL}/${translationId}/chapters`, {
      bookName,
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch chapters");
  },

  getVersesBatch: async (
    translationId: string,
    bookName: string,
    chapters: number[]
  ): Promise<ChapterVerseData[]> => {
    const offline = await offlineEdition(translationId);
    if (offline) {
      const rows = chapters.map(chapter => offline.find(row => row.bookName === bookName && row.chapterNumber === chapter));
      if (rows.some(row => !row)) throw new Error('Chapter is not included in the downloaded edition');
      return rows as ChapterVerseData[];
    }
    const response = await api.post(`${BASE_URL}/${translationId}/verses-batch`, {
      bookName,
      chapters,
    }, { timeout: 60000 });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch verses batch");
  },

  getVerses: async (
    translationId: string,
    bookName: string,
    chapter: number
  ): Promise<VerseData> => {
    const offline = await offlineEdition(translationId);
    if (offline) {
      const row = offline.find(item => item.bookName === bookName && item.chapterNumber === chapter);
      if (!row) throw new Error('Chapter is not included in the downloaded edition');
      return row;
    }
    const response = await api.post(`${BASE_URL}/${translationId}/verses`, {
      bookName,
      chapter,
    }, { timeout: 60000 });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch verses");
  },

  /** Section headings for one chapter, optionally translated to `lang`. */
  getChapterHeadings: async (
    translationId: string,
    bookName: string,
    chapter: number,
    lang?: string
  ): Promise<ChapterHeading[]> => {
    const response = await api.post(
      `${BASE_URL}/${translationId}/chapter-headings`,
      // Decorative headings are English source for Google's web translation.
      // Scripture itself is always returned from the selected edition's XML.
      { bookName, chapter, lang: "en" },
    );
    if (response.data.success) {
      return response.data.data?.headings || [];
    }
    throw new Error(response.data.message || "Failed to fetch chapter headings");
  },

  getVerse: async (
    translationId: string,
    bookName: string,
    chapter: number,
    verseNumber: number
  ): Promise<Verse> => {
    const offline = await offlineEdition(translationId);
    if (offline) {
      const verse = offline.find(row => row.bookName === bookName && row.chapterNumber === chapter)?.verses.find(item => item.verseNumber === verseNumber);
      if (!verse) throw new Error('Verse is not included in the downloaded edition');
      return verse;
    }
    const response = await api.post(`${BASE_URL}/${translationId}/verse`, {
      bookName,
      chapter,
      verseNumber,
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch verse");
  },

  search: async (
    translationId: string,
    query: string,
    limit?: number
  ): Promise<{ count: number; query: string; data: SearchResult[] }> => {
    const response = await api.post(`${BASE_URL}/${translationId}/search`, {
      query,
      limit,
    });
    if (response.data.success) {
      return {
        count: response.data.count,
        query: response.data.query,
        data: response.data.data,
      };
    }
    throw new Error(response.data.message || "Search failed");
  },

  getChapterRange: async (
    translationId: string,
    bookName: string,
    startChapter: number,
    endChapter: number
  ): Promise<{ bookNumber: number; bookName: string; verses: Verse[] }> => {
    const response = await api.post(
      `${BASE_URL}/${translationId}/chapter-range`,
      {
        bookName,
        startChapter,
        endChapter,
      }
    );
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch chapter range");
  },

  getReading: async (
    translationId: string,
    startBook: string,
    startChapter: number,
    endBook: string,
    endChapter: number
  ): Promise<any> => {
    const response = await api.post(`${BASE_URL}/${translationId}/reading`, {
      startBook,
      startChapter,
      endBook,
      endChapter,
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to fetch reading");
  },
};

export const getTranslationSettings = async (): Promise<{ freeTranslationsOnly: boolean; defaultTranslationId: string }> => {
  const response = await api.get(`${BASE_URL}/settings`);
  if (response.data.success) {
    return response.data.data;
  }
  return { freeTranslationsOnly: false, defaultTranslationId: "Berean" };
};

export const mapTranslationId = (frontendId: string): string => {
  const mapping: Record<string, string> = {
    Berean: "Berean",
    BSB: "Berean",
    KJV: "KJV",
    WEB: "WEB",
    ASV: "ASV",
    YLT: "YLT",
    DARBY: "Darby",
    WEBSTER: "WEBSTER",
    BBE: "BBE",
    NIV: "NIV",
    ESV: "ESV",
    NASB: "NASB",
    NLT: "NLT",
    CSB: "CSB",
    HCSB: "HCSB",
    GNT: "GNT",
    NIRV: "NIRV",
    RSV: "RSV",
    NRSV: "NRSV",
    NET: "NET",
    MEV: "MEV",
    LSB: "LSB",
    NASU: "NASU",
    AMPClassic: "AmplifiedClassic",
    EASY: "EASY",
    Passion: "Passion",
    // The Living Bible remains mapped to the public-domain Tyndale text.
    // NKJV resolves to its own edition (or the backend's Tyndale fallback
    // when no NKJV source is configured).
    TL: "Tyndale",
    NKJ: "NKJV",
    NKJV: "NKJV",
    LIVING: "Tyndale",
    Tyndale: "Tyndale",
    ERV: "ERV",
  };
  return mapping[frontendId] || frontendId;
};

export const mapFrontendId = (backendId: string): string => {
  const mapping: Record<string, string> = {
    Berean: "BSB",
    KJV: "KJV",
    GW: "GW",
    ASV: "ASV",
    YLT: "YLT",
    Darby: "DARBY",
    Amplified: "Amplified",
    EASY: "EASY",
    NIV: "NIV",
    ESV: "ESV",
    NASB: "NASB",
    NKJ: "NKJV",
    NKJV: "NKJV",
    NLT: "NLT",
    CSB: "CSB",
    HCSB: "HCSB",
    GNT: "GNT",
    NIRV: "NIRV",
    RSV: "RSV",
    NRSV: "NRSV",
    NET: "NET",
    MEV: "MEV",
    LSB: "LSB",
    NASU: "NASU",
    AmplifiedClassic: "AMPClassic",
    Passion: "Passion",
    TL: "Tyndale",
    Tyndale: "Tyndale",
    ERV: "ERV",
  };
  return mapping[backendId] || backendId;
};
