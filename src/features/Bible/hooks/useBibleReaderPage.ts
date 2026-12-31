import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/components/languages/languageProvider";
import { toast } from "@/components/ui/sonner";
import { API_BASE_URL } from "@/services/api";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import {
  BIBLE_BOOKS,
  BIBLE_READER_DEFAULT_FONT_SIZE,
  BIBLE_READER_MAX_FONT_SIZE,
  BIBLE_READER_MIN_FONT_SIZE,
  VERSE_HIGHLIGHT_COLORS,
} from "../constants";
import { useBibleReader } from "./useBibleReader";
import { useSearchReaderAction } from "./useSearchReaderAction";
import { getVerseExplanation } from "../services/verseExplanation";
import type {
  LabStage,
  VerseExplanationData,
  VerseActionTarget,
  VerseArrival,
  VerseStudyAction,
} from "../types";
import { getContiguousVerseRange } from "../utils/selectedVerseRange";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useGuestReadingGate } from './useGuestReadingGate';
import { useAuth } from "@/contexts/AuthContext";
import { saveLastPassage } from "../utils/openLastPassage";

/** Default swatch for one-tap highlight actions (app's Yellow, id 3). */
const DEFAULT_HIGHLIGHT_COLOR_ID = VERSE_HIGHLIGHT_COLORS.find(
  (c) => c.name === "Yellow",
)?.id ?? 3;
function getInitialFontSize(): number {
  try {
    const stored = Number.parseInt(
      localStorage.getItem("bible-font-size") ||
        String(BIBLE_READER_DEFAULT_FONT_SIZE),
      10,
    );
    return Number.isFinite(stored)
      ? Math.min(
          Math.max(stored, BIBLE_READER_MIN_FONT_SIZE),
          BIBLE_READER_MAX_FONT_SIZE,
        )
      : BIBLE_READER_DEFAULT_FONT_SIZE;
  } catch {
    return BIBLE_READER_DEFAULT_FONT_SIZE;
  }
}

export function useBibleReaderPage() {
  const navigate = useNavigate();
  const guestGate = useGuestReadingGate();
  const readerId = useAuth().userInfo?.id;
  const protect = guestGate.protect;
  const { isRtl, t, lang } = useLanguage();
  const { data: readerData, actions: readerActions } = useBibleReader();
  const searchParams = readerData.passageParams;
  const reader = { ...readerData, ...readerActions };
  const audio = useAudioPlayer();
  const scrollRef = useRef<HTMLDivElement>(null);

  const lastFocusedVerseRef = useRef<string | null>(null);
  const scrollAnimationRef = useRef<number | null>(null);
  const pendingChapterRef = useRef<string | null>(
    searchParams.has("chapter") ? `${reader.selectedBook}-${reader.selectedChapter}` : null,
  );
  const initialScrollTop = useRef<number | null>(null);
  const arrivalAnchor = useRef<VerseArrival | null>(null);
  const loadedPassageRef = useRef<string | null>(null);
  const visibleChapterRef = useRef(reader.selectedChapter);
  const { chapters, chapterRefs, setVisibleChapter } = reader;
  const [translationOpen, setTranslationOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerVerse, setDrawerVerse] = useState({
    intro: false,
    book: "",
    chapter: 0,
    verse: 0,
  });
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanation, setExplanation] =
    useState<VerseExplanationData | null>(null);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [multiHighlightDialogOpen, setMultiHighlightDialogOpen] = useState(false);
  const [multiHighlightSaving, setMultiHighlightSaving] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteDialogMode, setNoteDialogMode] = useState<"create" | "edit">("create");
  const [noteDialogVerseRef, setNoteDialogVerseRef] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteDeleting, setNoteDeleting] = useState(false);
  const [noteTargetKey, setNoteTargetKey] = useState<string | null>(null);
  const [verseActionsOpen, setVerseActionsOpen] = useState(false);
  const [verseActionTarget, setVerseActionTarget] =
    useState<VerseActionTarget | null>(null);
  const [fontSize, setFontSize] = useState(getInitialFontSize);

  useSearchReaderAction({
    params: searchParams, chapters: reader.chapters,
    loading: reader.loading || reader.annotationsLoading, versionId: reader.versionId,
    onAction: (action, book, chapter, verse) => {
      if (action !== "note" && action !== "highlight") return handleStudyAction(action, book, chapter, verse);
      if (guestGate.requestAccount("Notes and highlights require an account.")) return;
      const key = `${book}-${chapter}-${verse}`;
      reader.clearSelectedVerses();
      reader.toggleVerse(key);
      if (action === "highlight") {
        setMultiHighlightDialogOpen(true);
      } else {
        const existingNote = reader.verseNotes[key] || "";
        setNoteText(existingNote);
        setNoteDialogMode(existingNote ? "edit" : "create");
        setNoteDialogVerseRef(`${book} ${chapter}:${verse}`);
        setNoteTargetKey(key);
        setNoteDialogOpen(true);
      }
    },
  });

  // ── Audio “now reading” tracking ─────────────────────────────────────────
  // The audio player reports an index into the playlist it was given; map it
  // back to the verse currently being read so the text can highlight it and
  // auto-scroll can keep it in view.
  const [audioVerseKey, setAudioVerseKey] = useState<string | null>(null);
  const playlistRef = useRef<
    Array<{ text: string; key: string; book: string; chapter: number; verse: number }> | null
  >(null);

  const updateFontSize = useCallback((size: number) => {
    const validSize = Number.isFinite(size)
      ? Math.min(
          Math.max(Math.trunc(size), BIBLE_READER_MIN_FONT_SIZE),
          BIBLE_READER_MAX_FONT_SIZE,
        )
      : getInitialFontSize();
    setFontSize(validSize);
    try {
      localStorage.setItem("bible-font-size", String(validSize));
    } catch {
      /* unavailable */
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen || !drawerVerse.book) return;
    let cancelled = false;
    setExplanationLoading(true);
    setExplanation(null);
    getVerseExplanation(
      drawerVerse.book,
      drawerVerse.chapter,
      drawerVerse.verse,
      lang,
      reader.versionId,
    )
      .then((result) => {
        if (!cancelled) setExplanation(result);
      })
      .catch(() => {
        if (!cancelled) setExplanation(null);
      })
      .finally(() => {
        if (!cancelled) setExplanationLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [drawerOpen, drawerVerse, lang, reader.versionId]);

  useLayoutEffect(() => {
    if (chapters.length === 0) {
      loadedPassageRef.current = null;
      return;
    }
    const firstChapter = chapters[0];
    const passageKey = `${firstChapter.book}-${firstChapter.chapter}`;
    if (loadedPassageRef.current === passageKey) return;
    loadedPassageRef.current = passageKey;
    lastFocusedVerseRef.current = null;
    initialScrollTop.current = null;
    if (!reader.selectedVerse && scrollRef.current)
      scrollRef.current.scrollTop = 0;
  }, [chapters, reader.selectedVerse]);

  // Anchor before the scroll observer can save a preceding chapter. Headings
  // arrive separately and can change the height of the preceding chapters.
  useLayoutEffect(() => {
    const root = scrollRef.current;
    const key = pendingChapterRef.current;
    if (!root || !key || !chapters.length) return;
    const target = chapterRefs.current[key];
    if (!target || !root.contains(target)) return;
    if (initialScrollTop.current !== null && Math.abs(root.scrollTop - initialScrollTop.current) > 1) {
      pendingChapterRef.current = null;
      return;
    }
    root.scrollTop += target.getBoundingClientRect().top - root.getBoundingClientRect().top;
    initialScrollTop.current = root.scrollTop;
    if (reader.headingsByChapter[key] || reader.selectedVerse) pendingChapterRef.current = null;
  }, [chapterRefs, chapters, reader.headingsByChapter, reader.selectedVerse]);

  const stopScrollAnimation = useCallback(() => {
    if (scrollAnimationRef.current !== null) {
      cancelAnimationFrame(scrollAnimationRef.current);
      scrollAnimationRef.current = null;
    }
  }, []);

  const animateScrollTo = useCallback(
    (targetTop: number, duration = 850) => {
      const scrollRoot = scrollRef.current;
      if (!scrollRoot) return;
      stopScrollAnimation();
      const maxScroll = Math.max(
        scrollRoot.scrollHeight - scrollRoot.clientHeight,
        0,
      );
      const target = Math.min(Math.max(targetTop, 0), maxScroll);
      const start = scrollRoot.scrollTop;
      const distance = target - start;
      if (
        Math.abs(distance) < 2 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        scrollRoot.scrollTop = target;
        return;
      }
      const startedAt = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        scrollRoot.scrollTop = start + distance * eased;
        if (progress < 1)
          scrollAnimationRef.current = requestAnimationFrame(step);
        else scrollAnimationRef.current = null;
      };
      scrollAnimationRef.current = requestAnimationFrame(step);
    },
    [stopScrollAnimation],
  );

  const scrollToChapter = useCallback(
    (book: string, chapter: number) => {
      const scrollRoot = scrollRef.current;
      const chapterElement = chapterRefs.current[`${book}-${chapter}`];
      if (!scrollRoot || !chapterElement) return false;
      const rootTop = scrollRoot.getBoundingClientRect().top;
      const chapterTop = chapterElement.getBoundingClientRect().top;
      animateScrollTo(scrollRoot.scrollTop + chapterTop - rootTop, 950);
      return true;
    },
    [animateScrollTo, chapterRefs],
  );

  // Stop scroll animation on user interaction
  useEffect(() => {
    const scrollRoot = scrollRef.current;
    if (!scrollRoot) return;
    const stop = () => stopScrollAnimation();
    scrollRoot.addEventListener("wheel", stop, { passive: true });
    scrollRoot.addEventListener("touchstart", stop, { passive: true });
    return () => {
      scrollRoot.removeEventListener("wheel", stop);
      scrollRoot.removeEventListener("touchstart", stop);
      stopScrollAnimation();
    };
  }, [stopScrollAnimation]);

  const { verseRefs, selectedBook, selectedChapter } = reader;
  const requestedVerse = Number(searchParams.get("verse")) || 1;
  const chapterLoaded = chapters.some(c => c.book === selectedBook && c.chapter === selectedChapter);
  useEffect(() => {
    if (chapterLoaded) {
      saveLastPassage(readerId, { book: selectedBook, chapter: selectedChapter, verse: requestedVerse });
    }
  }, [readerId, selectedBook, selectedChapter, requestedVerse, chapterLoaded]);

  // Track visible chapter on scroll
  useEffect(() => {
    visibleChapterRef.current = reader.selectedChapter;
  }, [reader.selectedChapter]);

  useEffect(() => {
    const scrollRoot = scrollRef.current;
    if (!scrollRoot || chapters.length === 0) return;
    let frame: number | null = null;
    const updateVisibleChapter = () => {
      frame = null;
      // Centering verse 1 may put the reading line in the preceding chapter.
      // Don't discard the requested passage until the user actually scrolls.
      if (initialScrollTop.current !== null) {
        if (Math.abs(scrollRoot.scrollTop - initialScrollTop.current) <= 1) return;
        initialScrollTop.current = null;
        pendingChapterRef.current = null;
      }
      const rootRect = scrollRoot.getBoundingClientRect();
      const readingOffset = Math.min(
        Math.max(scrollRoot.clientHeight * 0.22, 72),
        180,
      );
      const readingLine = rootRect.top + readingOffset;
      let visibleChapter = chapters[0];
      for (const chapter of chapters) {
        const element =
          chapterRefs.current[`${chapter.book}-${chapter.chapter}`];
        if (!element || element.getBoundingClientRect().top > readingLine)
          break;
        visibleChapter = chapter;
      }
      if (visibleChapter.chapter !== visibleChapterRef.current) {
        visibleChapterRef.current = visibleChapter.chapter;
        setVisibleChapter(visibleChapter.chapter);
      }
    };
    const saveVisibleVerse = () => {
      const chapter = chapters.find(c => c.chapter === visibleChapterRef.current);
      if (!readerId || !chapter) return;
      const top = scrollRoot.getBoundingClientRect().top;
      const target = verseRefs.current[`${chapter.book}-${chapter.chapter}-${requestedVerse}`]?.getBoundingClientRect();
      if (target && target.bottom > top && target.top < top + scrollRoot.clientHeight) return;
      const visible = chapter.verses.find(v => {
        const span = verseRefs.current[`${chapter.book}-${chapter.chapter}-${v.verse}`];
        return span && span.getBoundingClientRect().bottom > top;
      });
      if (visible) saveLastPassage(readerId, { book: chapter.book, chapter: chapter.chapter, verse: visible.verse });
    };
    let pending: number | undefined;
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(updateVisibleChapter);
      window.clearTimeout(pending);
      pending = window.setTimeout(() => { pending = undefined; saveVisibleVerse(); }, 250);
    };
    scrollRoot.addEventListener("scroll", onScroll, { passive: true });
    updateVisibleChapter();
    return () => {
      scrollRoot.removeEventListener("scroll", onScroll);
      window.clearTimeout(pending);
      if (pending !== undefined) saveVisibleVerse();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [chapterRefs, chapters, setVisibleChapter, readerId, verseRefs, requestedVerse]);

  // Infinite scroll observer for loadMore
  useEffect(() => {
    const scrollRoot = scrollRef.current;
    const sentinel = reader.loadMoreRef.current;
    if (!sentinel || !scrollRoot || !reader.hasMore || reader.loadError) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void reader.loadMore();
      },
      { root: scrollRoot, rootMargin: "300px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    reader,
    reader.hasMore,
    reader.loadError,
    reader.loadMore,
    reader.loadMoreRef,
  ]);

  // Focus a deep link once, without changing the reader's saved highlights.
  const [arrival, setArrival] = useState<VerseArrival | null>(null);
  const labContext = searchParams.get("labContext") === "1";
  useEffect(() => {
    if (!arrival || arrival.labContext) return;
    const timeout = window.setTimeout(() => setArrival(null), 2700);
    return () => window.clearTimeout(timeout);
  }, [arrival]);
  const requestedEnd = Number(searchParams.get("verseEnd"));
  useEffect(() => {
    if (!reader.selectedVerse) {
      setArrival(null);
      lastFocusedVerseRef.current = null;
      return;
    }
    if (reader.loading) return;
    const key = `${reader.selectedBook}-${reader.selectedChapter}-${reader.selectedVerse}`;
    const signature = `${key}:${requestedEnd}:${labContext}`;
    if (lastFocusedVerseRef.current === signature) return;
    const element = reader.verseRefs.current[key];
    if (!element) return;
    const frame = requestAnimationFrame(() => {
      if (!element.isConnected) return;
      lastFocusedVerseRef.current = signature;
      const first = reader.selectedVerse!;
      const last = Number.isInteger(requestedEnd) && requestedEnd >= first && requestedEnd <= 176 ? requestedEnd : first;
      setArrival({ chapterKey: `${reader.selectedBook}-${reader.selectedChapter}`, first, last, labContext });
    });
    return () => cancelAnimationFrame(frame);
  }, [
    labContext,
    requestedEnd,
    reader.chapters,
    reader.loading,
    reader.selectedBook,
    reader.selectedChapter,
    reader.selectedVerse,
    reader.verseRefs,
  ]);

  // Late headings can shift a passage by several screens in continuous mode.
  // Recenter only while the reader hasn't scrolled away from the initial jump.
  useLayoutEffect(() => {
    const root = scrollRef.current;
    if (!root || !arrival) return;
    const { chapterKey, first, last } = arrival;
    const start = reader.verseRefs.current[`${chapterKey}-${first}`];
    const end = reader.verseRefs.current[`${chapterKey}-${last}`] ?? start;
    if (!start || !end) return;
    if (arrivalAnchor.current === arrival && initialScrollTop.current === null) return;
    arrivalAnchor.current = arrival;
    const top = start.getBoundingClientRect().top;
    const height = end.getBoundingClientRect().bottom - top;
    root.scrollTop += top - root.getBoundingClientRect().top - Math.max(0, (root.clientHeight - height) / 2);
    initialScrollTop.current = root.scrollTop;
  }, [arrival, reader.headingsByChapter, reader.verseRefs]);

  const handleReadChapter = useCallback(() => {
    if (audio.isPlaying || audio.isPaused) {
      audio.stopPlayback();
      return;
    }
    const chapterChapters = reader.chapters.filter(
      (chapter) =>
        chapter.book === reader.selectedBook &&
        chapter.chapter === reader.selectedChapter,
    );
    // Each playlist item carries BOTH the spoken text (consumed by the audio
    // player) and the verse identity (consumed by the highlight/scroll maps).
    const playlist = chapterChapters.flatMap((chapter) =>
      chapter.verses
        .filter((verse) => verse.text)
        .map((verse) => ({
          text: verse.text,
          language: chapter.language,
          key: `${chapter.book}-${chapter.chapter}-${verse.verse}`,
          book: chapter.book,
          chapter: chapter.chapter,
          verse: verse.verse,
        })),
    );
    if (playlist.length === 0) return;
    playlistRef.current = playlist;
    audio.startPlayback(playlist, 0);
    // Immediately reflect the first verse so the highlight appears in sync.
    setAudioVerseKey(playlist[0].key);
  }, [audio, reader.chapters, reader.selectedBook, reader.selectedChapter]);

  // Multi-verse selection playback (“Listen” on selected verses) is defined
  // after selectedVerseData below (TDZ — it closes over it).

  // Map the player's playlist index to the verse key being read.
  useEffect(() => {
    if (!audio.isPlaying && !audio.isPaused) {
      setAudioVerseKey(null);
      return;
    }
    const playlist = playlistRef.current;
    if (!playlist) return;
    const item = playlist[audio.currentVerseIdx];
    if (item) setAudioVerseKey(item.key);
  }, [audio.currentVerseIdx, audio.isPlaying, audio.isPaused]);

  // Keep the verse being read in view: scroll only when it is out of the
  // viewport, so the user's manual scrolling is respected while following
  // along. Checks run on every verse change and while playing.
  useEffect(() => {
    if (!audioVerseKey || (!audio.isPlaying && !audio.isPaused)) return;
    const scrollRoot = scrollRef.current;
    const element = reader.verseRefs.current[audioVerseKey];
    if (!scrollRoot || !element) return;

    const ensureVisible = () => {
      const rootRect = scrollRoot.getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      const margin = 80;
      const fullyVisible =
        rect.top >= rootRect.top + margin &&
        rect.bottom <= rootRect.bottom - margin;
      if (fullyVisible) return;
      requestAnimationFrame(() => {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    };
    ensureVisible();
  }, [audioVerseKey, audio.isPlaying, audio.isPaused, reader.verseRefs]);

  const handleExplainVerse = useCallback(
    (book: string, chapter: number, verse: number, intro = false) => {
      setDrawerVerse({ book, chapter, verse, intro });
      setDrawerOpen(true);
    },
    [],
  );

  const handleOpenVerseActions = useCallback(
    (book: string, chapter: number, verse: number) => {
      const text =
        reader.chapters
          .find((item) => item.book === book && item.chapter === chapter)
          ?.verses.find((item) => item.verse === verse)?.text ?? "";
      setVerseActionTarget({ book, chapter, verse, text });
      setVerseActionsOpen(true);
    },
    [reader.chapters],
  );

  const navigateFromVerse = useCallback(
    (path: string, extra: Record<string, string> = {}) => {
      if (!verseActionTarget) return navigate(path);
      navigate(path, { state: {
        book: verseActionTarget.book,
        chapter: String(verseActionTarget.chapter),
        verse: String(verseActionTarget.verse),
        ...extra,
      } });
    },
    [navigate, verseActionTarget],
  );

  function handleStudyAction(action: VerseStudyAction, book: string, chapter: number, verse: number) {
    if (action === "more") return handleOpenVerseActions(book, chapter, verse);
    if (guestGate.requestAccount(tt("Sign in to use study tools."))) return;
    if (action === "explain" || action === "intro") return handleExplainVerse(book, chapter, verse, action === "intro");
    const state = { book, chapter, verse, translation: reader.versionId };
    if (action === "lab") {
      return navigate("/bible-study", { state: { ...state, verseStart: verse, verseEnd: verse, requestedStage: "look" } });
    }
    navigate(action === "journal" ? "/journal/new" : "/strongs-dictionary", { state });
  }

  const handleActionLab = useCallback(
    (stage: LabStage) => {
      if (!verseActionTarget) return;
      navigateFromVerse("/bible-study", {
        verseStart: String(verseActionTarget.verse),
        verseEnd: String(verseActionTarget.verseEnd ?? verseActionTarget.verse),
        requestedStage: stage,
      });
    },
    [navigateFromVerse, verseActionTarget],
  );

  const handleActionListen = useCallback(() => {
    if (!verseActionTarget?.text) return;
    const { book, chapter, verse, verseEnd } = verseActionTarget;
    const source = reader.chapters.find(item => item.book === book && item.chapter === chapter);
    if (!source) return;
    const playlist = source.verses.filter(item => item.verse >= verse && item.verse <= (verseEnd ?? verse))
      .map(item => ({ ...item, book, chapter, language: source.language, key: `${book}-${chapter}-${item.verse}` }));
    if (!playlist.length) return;
    playlistRef.current = playlist;
    audio.startPlayback(playlist, 0);
    setAudioVerseKey(playlist[0].key);
  }, [audio, reader.chapters, verseActionTarget]);

  const handleActionHighlight = useCallback(async () => {
    if (!verseActionTarget) return;
    try {
      await reader.toggleHighlight(
        verseActionTarget.book,
        verseActionTarget.chapter,
        verseActionTarget.verse,
        DEFAULT_HIGHLIGHT_COLOR_ID,
      );
    } catch {
      toast.error(tt("Unable to update the highlight"));
    }
  }, [reader, verseActionTarget]);

  const handleActionFavorite = useCallback(async () => {
    if (!verseActionTarget) return;
    try {
      await reader.toggleFavorite(
        verseActionTarget.book,
        verseActionTarget.chapter,
        verseActionTarget.verse,
      );
    } catch {
      toast.error(tt("Unable to update the favorite"));
    }
  }, [reader, verseActionTarget]);

  const handleActionNote = useCallback(() => {
    if (!verseActionTarget) return;
    const key = `${verseActionTarget.book}-${verseActionTarget.chapter}-${verseActionTarget.verse}`;
    reader.clearSelectedVerses();
    reader.toggleVerse(key);
    const existingNote = reader.verseNotes[key] || "";
    setNoteText(existingNote);
    setNoteDialogMode(existingNote ? "edit" : "create");
    setNoteDialogVerseRef(`${verseActionTarget.book} ${verseActionTarget.chapter}:${verseActionTarget.verse}`);
    setNoteTargetKey(key);
    setNoteDialogOpen(true);
  }, [reader, verseActionTarget]);

  const handleActionCopy = useCallback(async () => {
    if (!verseActionTarget) return;
    const text = `${verseActionTarget.book} ${verseActionTarget.chapter}:${verseActionTarget.verse} ${verseActionTarget.text}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(tt("Verse copied"));
    } catch {
      toast.error(tt("Unable to copy the verse"));
    }
  }, [verseActionTarget]);

  const handleActionShare = useCallback(async () => {
    if (!verseActionTarget) return;
    const reference = `${verseActionTarget.book} ${verseActionTarget.chapter}:${verseActionTarget.verse}`;
    const text = `${reference} ${verseActionTarget.text}`;
    try {
      if (navigator.share) await navigator.share({ title: reference, text });
      else await navigator.clipboard.writeText(text);
      toast.success(
        navigator.share ? "Verse shared" : "Verse copied for sharing",
      );
    } catch (error) {
      if ((error as DOMException)?.name !== "AbortError") {
        toast.error(tt("Unable to share the verse"));
      }
    }
  }, [verseActionTarget]);

  const handleToggleHighlight = useCallback(
    async (book: string, chapter: number, verse: number, colorId: number) => {
      try {
        await reader.toggleHighlight(book, chapter, verse, colorId);
      } catch {
        toast.error(tt("Unable to update the highlight"));
      }
    },
    [reader],
  );

  const handleToggleFavorite = useCallback(
    async (book: string, chapter: number, verse: number) => {
      try {
        await reader.toggleFavorite(book, chapter, verse);
      } catch {
        toast.error(tt("Unable to update the favorite"));
      }
    },
    [reader],
  );

  const selectedVerseData = reader.chapters.flatMap((chapter) =>
    chapter.verses
      .filter((verse) =>
        reader.selectedVerses.includes(
          `${chapter.book}-${chapter.chapter}-${verse.verse}`,
        ),
      )
      .map((verse) => ({
        ...verse,
        book: chapter.book,
        chapter: chapter.chapter,
        language: chapter.language,
      })),
  );

  const handleOpenSelectedVerseActions = useCallback(() => {
    const target = getContiguousVerseRange(selectedVerseData);
    if (!target) {
      toast.error(
        tt('Exegesis Lab requires consecutive verses from one chapter.'),
      );
      return;
    }
    setVerseActionTarget(target);
    setVerseActionsOpen(true);
  }, [selectedVerseData]);

  const clearSelection = useCallback(
    () => reader.clearSelectedVerses(),
    [reader],
  );

  const handleCopySelected = useCallback(async () => {
    const text = selectedVerseData
      .map(
        (verse) =>
          `${verse.book} ${verse.chapter}:${verse.verse} ${verse.text}`,
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(tt("Selected verses copied"));
      clearSelection();
    } catch {
      toast.error(tt("Unable to copy the selected verses"));
    }
  }, [clearSelection, selectedVerseData]);

  const handleShareSelected = useCallback(async () => {
    const text = selectedVerseData
      .map(
        (verse) =>
          `${verse.book} ${verse.chapter}:${verse.verse} ${verse.text}`,
      )
      .join("\n");
    try {
      if (navigator.share)
        await navigator.share({ title: tt("Selected Bible verses"), text });
      else await navigator.clipboard.writeText(text);
      toast.success(
        navigator.share ? "Verses shared" : "Verses copied for sharing",
      );
    } catch (error) {
      if ((error as DOMException)?.name !== "AbortError")
        toast.error(tt("Unable to share the selected verses"));
    }
  }, [selectedVerseData]);

  // Multi-verse selection playback with the same now-reading tracking as
  // full-chapter reading (defined here because it closes over selectedVerseData).
  const handleListenSelectedAudio = useCallback(() => {
    if (selectedVerseData.length === 0) return;
    const playlist = selectedVerseData.map((verse) => ({
      text: verse.text,
      language: verse.language,
      key: `${verse.book}-${verse.chapter}-${verse.verse}`,
      book: verse.book,
      chapter: verse.chapter,
      verse: verse.verse,
    }));
    playlistRef.current = playlist;
    audio.startPlayback(playlist, 0);
    setAudioVerseKey(playlist[0].key);
    clearSelection();
  }, [audio, clearSelection, selectedVerseData]);

  /** Open the multi-select highlight color picker instead of applying a default. */
  const openMultiHighlightDialog = useCallback(() => {
    if (selectedVerseData.length === 0) return;
    setMultiHighlightDialogOpen(true);
  }, [selectedVerseData.length]);

  const closeMultiHighlightDialog = useCallback(
    () => setMultiHighlightDialogOpen(false),
    [],
  );

  /** Apply the chosen color to every selected verse. */
  const confirmMultiHighlight = useCallback(
    async (colorId: number) => {
      if (selectedVerseData.length === 0) return;
      setMultiHighlightSaving(true);
      try {
        await Promise.all(
          selectedVerseData.map((verse) =>
            reader.toggleHighlight(
              verse.book,
              verse.chapter,
              verse.verse,
              colorId,
            ),
          ),
        );
        toast.success(
          `Highlighted ${selectedVerseData.length} verse${selectedVerseData.length === 1 ? "" : "s"}`,
        );
      } catch {
        toast.error(tt("Unable to highlight the selected verses"));
      } finally {
        setMultiHighlightSaving(false);
        clearSelection();
        setMultiHighlightDialogOpen(false);
      }
    },
    [clearSelection, reader, selectedVerseData],
  );

  /** Remove highlights from every selected verse (colorId 0 = remove). */
  const clearMultiHighlights = useCallback(async () => {
    if (selectedVerseData.length === 0) return;
    setMultiHighlightSaving(true);
    try {
      await Promise.all(
        selectedVerseData.map((verse) =>
          reader.toggleHighlight(verse.book, verse.chapter, verse.verse, 0),
        ),
      );
      toast.success(tt("Highlights removed"));
    } catch {
      toast.error(tt("Unable to remove the highlights"));
    } finally {
      setMultiHighlightSaving(false);
      clearSelection();
      setMultiHighlightDialogOpen(false);
    }
  }, [clearSelection, reader, selectedVerseData]);

  const handleMultiFavorite = useCallback(async () => {
    try {
      await Promise.all(
        selectedVerseData.map((verse) =>
          reader.toggleFavorite(verse.book, verse.chapter, verse.verse),
        ),
      );
      toast.success(tt("Favorites updated"));
    } catch {
      toast.error(tt("Unable to update favorites"));
    }
    clearSelection();
  }, [clearSelection, reader, selectedVerseData]);

  const handleOpenNote = useCallback(() => {
    if (selectedVerseData.length === 1) {
      const verse = selectedVerseData[0];
      const key = `${verse.book}-${verse.chapter}-${verse.verse}`;
      const existingNote = reader.verseNotes[key] || "";
      setNoteText(existingNote);
      setNoteDialogMode(existingNote ? "edit" : "create");
      setNoteDialogVerseRef(`${verse.book} ${verse.chapter}:${verse.verse}`);
      setNoteTargetKey(key);
    } else {
      setNoteText("");
      setNoteDialogMode("create");
      setNoteDialogVerseRef(`${selectedVerseData.length} verses`);
      setNoteTargetKey(null);
    }
    setNoteDialogOpen(true);
  }, [reader, selectedVerseData]);

  const handleSaveNote = useCallback(async () => {
    const note = noteText.trim();
    if (!note) return;
    setNoteSaving(true);
    try {
      await Promise.all(
        selectedVerseData.map((verse) =>
          reader.saveNote(verse.book, verse.chapter, verse.verse, note),
        ),
      );
      setNoteDialogOpen(false);
      setNoteText("");
      setNoteTargetKey(null);
      toast.success(
        selectedVerseData.length === 1
          ? "Note saved"
          : "Note saved to selected verses",
      );
    } catch {
      toast.error(tt("Unable to save the note"));
    } finally {
      setNoteSaving(false);
    }
    clearSelection();
  }, [clearSelection, noteText, reader, selectedVerseData]);

  const currentBookIndex = BIBLE_BOOKS.findIndex(
    (book) => book.bookName === reader.selectedBook,
  );
  const currentBook = BIBLE_BOOKS[currentBookIndex];
  const canGoPrev = currentBookIndex > 0 || reader.selectedChapter > 1;
  const canGoNext =
    currentBookIndex < BIBLE_BOOKS.length - 1 ||
    reader.selectedChapter < (currentBook?.maxChapter ?? 0);

  const handlePrevChapter = useCallback(() => {
    if (!canGoPrev) return;
    reader.clearSelectedVerses();
    if (reader.selectedChapter > 1) {
      const chapter = reader.selectedChapter - 1;
      if (!scrollToChapter(reader.selectedBook, chapter)) {
        pendingChapterRef.current = `${reader.selectedBook}-${chapter}`;
        reader.navigateTo(reader.selectedBook, chapter);
      }
    } else {
      const previousBook = BIBLE_BOOKS[currentBookIndex - 1];
      if (previousBook) {
        pendingChapterRef.current = `${previousBook.bookName}-${previousBook.maxChapter}`;
        reader.navigateTo(previousBook.bookName, previousBook.maxChapter);
      }
    }
  }, [canGoPrev, currentBookIndex, reader, scrollToChapter]);

  const handleNextChapter = useCallback(() => {
    if (!canGoNext) return;
    reader.clearSelectedVerses();
    if (reader.selectedChapter < (currentBook?.maxChapter ?? 0)) {
      const chapter = reader.selectedChapter + 1;
      if (scrollToChapter(reader.selectedBook, chapter)) return;
      if (reader.hasMore && !reader.loadingMore) {
        void reader.loadMore();
      } else {
        pendingChapterRef.current = `${reader.selectedBook}-${chapter}`;
        reader.navigateTo(reader.selectedBook, chapter);
      }
    } else {
      const nextBook = BIBLE_BOOKS[currentBookIndex + 1];
      if (nextBook) {
        pendingChapterRef.current = `${nextBook.bookName}-1`;
        reader.navigateTo(nextBook.bookName, 1);
      }
    }
  }, [canGoNext, currentBook, currentBookIndex, reader, scrollToChapter]);

  const scrollToTop = useCallback(() => {
    const element = scrollRef.current;
    if (element)
      animateScrollTo(element.scrollTop - element.clientHeight * 0.75, 650);
  }, [animateScrollTo]);

  const scrollToBottom = useCallback(() => {
    const element = scrollRef.current;
    if (element)
      animateScrollTo(element.scrollTop + element.clientHeight * 0.75, 650);
  }, [animateScrollTo]);

  const handleBookmark = useCallback(async () => {
    const firstVerse = reader.chapters
      .find(
        (chapter) =>
          chapter.book === reader.selectedBook &&
          chapter.chapter === reader.selectedChapter,
      )
      ?.verses.at(0);
    if (!firstVerse) return;
    try {
      await reader.toggleFavorite(
        reader.selectedBook,
        reader.selectedChapter,
        firstVerse.verse,
      );
      toast.success(tt("Chapter bookmark updated"));
    } catch {
      toast.error(tt("Unable to update the bookmark"));
    }
  }, [reader]);

  const handleDeleteNote = useCallback(async () => {
    if (!noteTargetKey) return;
    const [, bookName, chapterStr, verseStr] = noteTargetKey.match(/^(.+?)-(\d+)-(\d+)$/) || [];
    if (!bookName) return;
    setNoteDeleting(true);
    try {
      await reader.saveNote(bookName, parseInt(chapterStr), parseInt(verseStr), "");
      setNoteDialogOpen(false);
      setNoteText("");
      setNoteTargetKey(null);
      toast.success(tt("Note deleted"));
    } catch {
      toast.error(tt("Unable to delete the note"));
    } finally {
      setNoteDeleting(false);
    }
  }, [noteTargetKey, reader]);

  const audioActive = audio.isPlaying || audio.isPaused;
  const hasSelection = reader.selectedVerses.length > 0;

  return {
    data: {
      isGuest: guestGate.isGuest,
      guestGateMessage: guestGate.message,
      apiBaseUrl: API_BASE_URL,
      dir: isRtl ? ("rtl" as const) : ("ltr" as const),
      isRtl,
      backLabel: t.common.back,
      searchLabel: t.common.search,
      selectBookLabel: t.bibleReader.selectBook,
      selectChapterLabel: t.bibleReader.selectChapter,
      listenLabel: t.bibleReader.listen,
      stopLabel: t.bibleReader.stop,
      selectedBook: reader.selectedBook,
      selectedChapter: reader.selectedChapter,
      audioActive,
      availableTranslations: reader.availableTranslations,
      versionId: reader.versionId,
      translationOpen,
      fontSize,
      scrollRef,
      chapters: reader.chapters,
      headingsByChapter: reader.headingsByChapter,
      arrival,
      audioVerseKey,
      selectedVerses: reader.selectedVerses,
      highlights: reader.highlights,
      favorites: reader.favorites,
      verseNotes: reader.verseNotes,
      chapterRefs: reader.chapterRefs,
      verseRefs: reader.verseRefs,
      loading: reader.loading,
      loadError: reader.loadError,
      loadingMore: reader.loadingMore,
      hasMore: reader.hasMore,
      loadMoreRef: reader.loadMoreRef,
      hasSelection,
      selectedVerseCount: reader.selectedVerses.length,
      canGoPrev,
      canGoNext,
      audioState: {
        isPlaying: audio.isPlaying,
        isPaused: audio.isPaused,
        isBuffering: audio.isBuffering,
        speechRate: audio.speechRate,
        voices: audio.voices,
        selectedVoice: audio.selectedVoice,
        currentVerseIdx: audio.currentVerseIdx,
        totalVerses: audio.totalVerses,
        passageComplete: audio.passageComplete,
        volume: audio.volume,
        ttsEnabled: audio.ttsEnabled,
        repeatMode: audio.repeatMode,
      },
      drawerOpen,
      introOnly: drawerVerse.intro,
      drawerBookName: drawerVerse.book,
      drawerChapter: drawerVerse.chapter,
      drawerVerse: drawerVerse.verse,
      explanationLoading,
      explanation,
      explanationTitle: t.bibleReader.explanation,
      explanationLoadingLabel: t.bibleReader.loadingExplanation,
      explanationCloseLabel: t.bibleReader.closeExplanation,
      verseActionLabels: t.bibleReader as unknown as Record<string, string>,
      verseActionsOpen,
      verseActionTarget,
      noteDialogOpen,
      noteDialogMode,
      noteDialogVerseRef,
      noteText,
      noteSaving,
      noteDeleting,
      multiHighlightDialogOpen,
      multiHighlightSaving,
    },
    actions: {
      closeGuestGate: guestGate.close,
      goBack: () => navigate(-1),
      openBookSelection: () =>
        navigate("/bible-books", { state: { book: reader.selectedBook } }),
      openChapterSelection: () =>
        navigate("/bible-chapters", { state: { book: reader.selectedBook, chapter: reader.selectedChapter } }),
      handleReadChapter: protect(handleReadChapter, "Audio narration requires an account."),
      selectTranslation: reader.selectTranslation,
      setTranslationOpen,
      updateFontSize,
      openSearch: () => navigate("/search"),
      toggleVerse: reader.toggleVerse,
      handleToggleHighlight: protect(handleToggleHighlight, "Highlights require an account."),
      handleToggleFavorite: protect(handleToggleFavorite, "Favorites require an account."),
      handleExplainVerse: protect(handleExplainVerse, "Sign in to see verse explanations."),
      handleOpenVerseActions,
      retryLoad: reader.retryLoad,
      loadMore: reader.loadMore,
      openMultiHighlightDialog: protect(openMultiHighlightDialog, "Highlights require an account."),
      closeMultiHighlightDialog,
      confirmMultiHighlight: protect(confirmMultiHighlight),
      clearMultiHighlights: protect(clearMultiHighlights),
      handleOpenNote: protect(handleOpenNote, "Notes require an account."),
      handleMultiFavorite: protect(handleMultiFavorite, "Favorites require an account."),
      handleCopySelected: protect(handleCopySelected, "Copying verses requires an account."),
      handleShareSelected: protect(handleShareSelected, "Sharing verses requires an account."),
      handleListenSelectedAudio: protect(handleListenSelectedAudio, "Audio narration requires an account."),
      handleOpenSelectedVerseActions,
      clearSelection,
      handlePrevChapter,
      handleNextChapter,
      scrollToTop,
      scrollToBottom,
      handleBookmark: protect(handleBookmark, "Bookmarks require an account."),
      audioActions: {
        startPlayback: audio.startPlayback,
        stopPlayback: audio.stopPlayback,
        pausePlayback: audio.pausePlayback,
        resumePlayback: audio.resumePlayback,
        togglePause: audio.togglePause,
        setSpeechRate: audio.setSpeechRate,
        cycleSpeed: audio.cycleSpeed,
        setVoice: audio.setVoice,
        skipForward: audio.skipForward,
        skipBackward: audio.skipBackward,
        seekToVerse: audio.seekToVerse,
        setVolume: audio.setVolume,
        setRepeatMode: audio.setRepeatMode,
        cycleRepeatMode: audio.cycleRepeatMode,
      },
      closeDrawer: () => setDrawerOpen(false),
      setVerseActionsOpen,
      handleStudyAction,
      handleActionLab: protect(handleActionLab, "Sign in to start an Exegesis Lab study."),
      handleActionListen: protect(handleActionListen, "Audio narration requires an account."),
      handleActionHighlight: protect(handleActionHighlight, "Highlights require an account."),
      handleActionNote: protect(handleActionNote, "Notes require an account."),
      openJournal: protect(() => navigateFromVerse("/journal/new"), "Sign in to write in your Journal."),
      handleActionFavorite: protect(handleActionFavorite, "Favorites require an account."),
      searchVerse: () =>
        navigate(
          "/search", { state: { query: verseActionTarget?.text.slice(0, 100) ?? "" } },
        ),
      handleActionShare: protect(handleActionShare, "Sharing verses requires an account."),
      handleActionCopy: protect(handleActionCopy, "Copying verses requires an account."),
      closeNoteDialog: () => setNoteDialogOpen(false),
      setNoteText,
      handleSaveNote: protect(handleSaveNote, "Notes require an account."),
      handleDeleteNote: protect(handleDeleteNote, "Notes require an account."),
    },
  };
}
