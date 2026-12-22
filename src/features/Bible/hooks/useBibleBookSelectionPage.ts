import { useCallback, useState, useSyncExternalStore } from "react";
import { getPackedBookName, getPublicPackState, subscribePublicPacks } from '@/services/publicReadingPacks';
import { useNavigate } from "react-router-dom";
import { useBibleLocation } from "./useBibleLocation";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import { BIBLE_SELECTION_BOOKS } from "../constants";
import type { BibleTestament } from "../types";

export function useBibleBookSelectionPage() {
  const navigate = useNavigate();
  const [searchParams] = useBibleLocation();
  const { lang, isRtl, t } = useLanguage();
  useSyncExternalStore(subscribePublicPacks, () => getPublicPackState('books', 'en'));
  const selectedBook = searchParams.get("book");
  const selectedBookData = BIBLE_SELECTION_BOOKS.find(
    (book) => book.bookName === selectedBook,
  );
  const [activeTestament, setActiveTestament] = useState<BibleTestament>(
    selectedBookData?.testament ?? "Old",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const books = BIBLE_SELECTION_BOOKS.map(book => ({ ...book, displayName: getPackedBookName(book.bookName, lang) || book.bookName })).filter((book) =>
    isFiltering
      ? book.bookName.toLowerCase().includes(normalizedQuery) || book.displayName.toLowerCase().includes(normalizedQuery)
      : book.testament === activeTestament,
  );

  const tabs = [
    { value: "Old" as const, label: tt("Old Testament"), count: 39 },
    { value: "New" as const, label: tt("New Testament"), count: 27 },
  ];

  const selectBook = useCallback(
    (bookName: string) => {
      navigate("/bible-chapters", { state: { book: bookName } });
    },
    [navigate],
  );

  return {
    data: {
      books,
      tabs,
      activeTestament,
      selectedBook,
      searchQuery,
      isFiltering,
      isRtl,
      title: t.bibleReader.selectBook,
      subtitle: `${BIBLE_SELECTION_BOOKS.length} ${tt("books")}`,
      searchPlaceholder: t.bibleReader.filterBooks,
      noResultsLabel: tt("No books found"),
      chaptersLabel: tt("chapters"),
      currentBookLabel: tt("Current book"),
      backLabel: t.common.back,
    },
    actions: {
      goBack: () => navigate(-1),
      setSearchQuery,
      clearSearch: () => setSearchQuery(""),
      setActiveTestament,
      selectBook,
    },
  };
}
