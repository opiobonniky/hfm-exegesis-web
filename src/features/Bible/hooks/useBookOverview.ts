// useBookOverview — fetches prologue data and reading position for a book
import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { useLanguage } from '@/components/languages/languageProvider';
import { getPublicPackState, subscribePublicPacks, hydratePublicPack, getPackedOverview } from '@/services/publicReadingPacks';
import { useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { getBookPrologue } from "@/services/bookProloguesApi";
import type { BookPrologue } from "@/services/bookProloguesApi";
import { bibleApi, markBookOverviewSeen } from "../services";

const OT_COUNT = 39;
const ORDINALS = [
  "First","Second","Third","Fourth","Fifth","Sixth","Seventh","Eighth",
  "Ninth","Tenth","Eleventh","Twelfth","Thirteenth","Fourteenth","Fifteenth",
  "Sixteenth","Seventeenth","Eighteenth","Nineteenth","Twentieth","Twenty-First",
  "Twenty-Second","Twenty-Third","Twenty-Fourth","Twenty-Fifth","Twenty-Sixth",
  "Twenty-Seventh","Twenty-Eighth","Twenty-Ninth","Thirtieth","Thirty-First",
  "Thirty-Second","Thirty-Third","Thirty-Fourth","Thirty-Fifth","Thirty-Sixth",
  "Thirty-Seventh","Thirty-Eighth","Thirty-Ninth","Fortieth","Forty-First",
  "Forty-Second","Forty-Third","Forty-Fourth","Forty-Fifth","Forty-Sixth","Forty-Seventh",
  "Forty-Eighth","Forty-Ninth","Fiftieth","Fifty-First","Fifty-Second",
  "Fifty-Third","Fifty-Fourth","Fifty-Fifth","Fifty-Sixth","Fifty-Seventh",
  "Fifty-Eighth","Fifty-Ninth","Sixtieth","Sixty-First","Sixty-Second",
  "Sixty-Third","Sixty-Fourth","Sixty-Fifth","Sixty-Sixth",
];

function getOTBooks(): string[] {
  return [
    "Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges",
    "Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles",
    "Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes",
    "Song of Solomon","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel",
    "Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk",
    "Zephaniah","Haggai","Zechariah","Malachi",
  ];
}

function getNTBooks(): string[] {
  return [
    "Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians",
    "Galatians","Ephesians","Philippians","Colossians","1 Thessalonians",
    "2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews",
    "James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation",
  ];
}

/** Get ordinal designation — "The First Book of the Bible" etc */
export const getBookDesignation = (
  bookName: string,
  template?: string,
): string | null => {
  const allBooks = getOTBooks().concat(getNTBooks());
  const index = allBooks.findIndex(
    (b) => b.toLowerCase() === bookName.toLowerCase(),
  );
  if (index < 0 || index >= ORDINALS.length) return null;
  const ordinal = ORDINALS[index];
  return (template || "The {ordinal} Book of the Bible").replace(
    "{ordinal}",
    ordinal,
  );
};

export const getBookTestament = (bookName: string): "Old" | "New" => {
  const allBooks = getOTBooks();
  const index = allBooks.findIndex(
    (b) => b.toLowerCase() === bookName.toLowerCase(),
  );
  return index >= 0 && index < OT_COUNT ? "Old" : "New";
};

export function useBookOverview(selectedBook?: string) {
  const { lang } = useLanguage();
  const packState = useSyncExternalStore(subscribePublicPacks, () => getPublicPackState('overview', lang));
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  // The book travels in router state so the address bar stays at
  // `/book-overview`; the query keeps older links working.
  const overviewState = (location.state || {}) as { book?: string; returnUrl?: string };
  const bookName = selectedBook || overviewState.book || searchParams.get("book") || "Genesis";
  const [prologue, setPrologue] = useState<BookPrologue | null>(null);
  const [loading, setLoading] = useState(true);
  const [resumeChapter, setResumeChapter] = useState<number | null>(null);
  const [resumeVerse, setResumeVerse] = useState<number | null>(null);

  // Fetch prologue
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    (async () => {
      try {
        await hydratePublicPack('overview', lang);
        const packed = getPackedOverview(bookName, lang);
        if (packed !== undefined) {
          if (!ignore) setPrologue(packed);
          return;
        }
        const p = await getBookPrologue(bookName);
        if (!ignore) setPrologue(p);
      } catch {
        if (!ignore) setPrologue(null);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [bookName, lang, packState.pack]);

  // Load saved reader position
  useEffect(() => {
    let ignore = false;
    setResumeChapter(null);
    setResumeVerse(null);
    (async () => {
      try {
        const res = await bibleApi.getLastReadPosition(bookName);
        if (res.returnCode === 200 && res.returnData) {
          const pos = res.returnData;
          if (!ignore && pos.chapter) setResumeChapter(pos.chapter);
          if (!ignore && pos.verseNumber) setResumeVerse(pos.verseNumber);
        }
      } catch {
        // ignore
      }
    })();
    return () => { ignore = true; };
  }, [bookName]);

  const isOt = getBookTestament(bookName) === "Old";
  const testamentLabel = isOt ? "Old Testament" : "New Testament";
  const designation = getPackedOverview(bookName, lang)?.designation || getBookDesignation(bookName);

  // Check for return URL (from auto-redirect)
  const returnUrl = overviewState.returnUrl || searchParams.get("return");

  const onStartReading = useCallback(() => {
    // Mark this book's overview as seen
    markBookOverviewSeen(bookName);

    // If there's a return URL, go back to where the user was
    if (returnUrl) {
      navigate(returnUrl, { replace: true });
      return;
    }

    // Otherwise navigate to the Bible reader
    const params = new URLSearchParams({
      book: bookName,
      chapter: String(resumeChapter ?? 1),
    });
    if (resumeVerse) params.set("verse", String(resumeVerse));
    navigate(`/bible-reader?${params.toString()}`);
  }, [bookName, resumeChapter, resumeVerse, returnUrl, navigate]);

  const onBack = useCallback(() => {
    // If there's a return URL, go back to where the user was
    if (returnUrl) {
      navigate(returnUrl, { replace: true });
      return;
    }
    navigate(-1);
  }, [returnUrl, navigate]);

  return { data: {
    bookName,
    prologue,
    loading,
    resumeChapter,
    resumeVerse,
    isOt,
    designation,
    testamentLabel,
    hasReturnUrl: !!returnUrl,
  }, actions: { onStartReading, onBack } };
}
