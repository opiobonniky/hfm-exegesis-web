// useVerseExplanationList — append each server page until the list is exhausted
import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { TOKEN_KEY } from "@/services/api";
import { useActiveBible } from "@/services/activeBible";
import { adminApi } from "../services/adminApi";
import {
  discardVerseExplanationPrefetch,
  prefetchVerseExplanationDetail,
} from "../services/verseExplanationDetail";
import {
  VERSE_EXPLANATION_DETAIL_PATH,
  verseExplanationDetailState,
  type VerseExplanationListRestoreState,
} from "../utils";
import type {
  VerseExplanationListItem,
  VerseExplanationPageData as PageData,
} from "../types";
import { tt } from "@/components/languages/hardcodedTranslate";
export type { VerseExplanationListItem };

export const VERSE_EXPLANATION_PAGE_SIZE = 42;

// Keep the last list visit in memory for the current login and history entry.
type ListSnapshot = {
  locationKey: string;
  token: string;
  data: PageData;
  filters: {
    search: string;
    bookName: string;
    chapter: string;
    verseNumber: string;
    bibleVersion: string;
    readerVersion: string;
    creatorName: string;
  };
  listRevision?: string;
  nextCursor?: string | null;
  scrollTop: number;
};
let lastListVisit: ListSnapshot | null = null;

export function useVerseExplanationList(
  pageSize = VERSE_EXPLANATION_PAGE_SIZE,
) {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const readerVersion = useActiveBible();
  const restore = location.state as (VerseExplanationListRestoreState & {
    savedExplanation?: VerseExplanationListItem;
  }) | null;
  const saved = restore?.savedExplanation;
  const [snapshot] = useState(() =>
    lastListVisit?.locationKey === location.key &&
    lastListVisit?.token === localStorage.getItem(TOKEN_KEY) &&
    lastListVisit.filters.readerVersion === readerVersion &&
    lastListVisit.data.pageSize === pageSize
      ? lastListVisit
      : null,
  );
  const [data, setData] = useState<PageData>(
    snapshot?.data ?? {
      items: saved ? [saved] : [],
      totalCount: 0,
      page: 1,
      pageSize,
      totalPages: 0,
    },
  );
  const [loading, setLoading] = useState(!snapshot);
  const [loadError, setLoadError] = useState<"request" | "list-changed" | null>(
    null,
  );
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState(snapshot?.filters.search ?? "");
  const [searchInput, setSearchInput] = useState(search);
  const [bookName, setBookName] = useState(snapshot?.filters.bookName ?? "");
  const [chapter, setChapter] = useState(snapshot?.filters.chapter ?? "");
  const [verseNumber, setVerseNumber] = useState(snapshot?.filters.verseNumber ?? "");
  const [bibleVersion, setBibleVersion] = useState(snapshot?.filters.bibleVersion ?? readerVersion);
  const [creatorName, setCreatorName] = useState(
    snapshot?.filters.creatorName ?? "",
  );
  const [page, setPage] = useState(snapshot?.data.page ?? 1);
  const [deleting, setDeleting] = useState<number | null>(null);
  const filterKey = JSON.stringify([
    search,
    bookName,
    chapter,
    verseNumber,
    bibleVersion,
    creatorName,
    pageSize,
  ]);
  const loadedList = useRef<{
    totalCount: number;
    revision?: string;
    filterKey: string;
    nextCursor?: string | null;
  } | null>(
    snapshot
      ? {
          totalCount: snapshot.data.totalCount,
          revision: snapshot.listRevision,
          filterKey,
          nextCursor: snapshot.nextCursor,
        }
      : null,
  );
  const requestKey = JSON.stringify([filterKey, page, revision]);
  const restoredRequest = useRef(snapshot ? requestKey : null);

  useEffect(() => {
    if (restoredRequest.current === requestKey) return;
    restoredRequest.current = null;
    let active = true;
    let previewRetry: ReturnType<typeof setTimeout> | undefined;
    const startedAt = performance.now();
    setLoading(true);
    setLoadError(null);
    if (loadedList.current && loadedList.current.filterKey !== filterKey) {
      setData({ items: [], totalCount: 0, page: 1, pageSize, totalPages: 0 });
    }
    const load = async () => {
      try {
        const previousList = loadedList.current;
        const fetchPage = () => adminApi.request(
          "bible",
          "get-admin-verses-explanations",
          {
            page,
            pageSize,
            listPreview: true,
            allowSourceFallback: true,
            cursorPagination: true,
            ...(page > 1 &&
              previousList?.nextCursor && { cursor: previousList.nextCursor }),
            search: search || undefined,
            bookName: bookName || undefined,
            chapter: chapter || undefined,
            verseNumber: verseNumber || undefined,
            bibleVersion: bibleVersion || undefined,
            creatorName: creatorName.trim() || undefined,
          },
        );
        const res = await fetchPage();
        if (!active) return;
        const rd = res?.returnData || res?.data;
        if (
          (res?.returnCode ?? res?.status) !== 200 ||
          !Array.isArray(rd?.explanations)
        ) {
          throw new Error("Failed to load verse explanations");
        }
        const totalCount = rd?.totalCount ?? 0;
        const totalPages = rd?.totalPages ?? Math.ceil(totalCount / pageSize);
        const listRevision =
          typeof rd.listRevision === "string" ? rd.listRevision : undefined;
        const nextCursor =
          typeof rd.nextCursor === "string" || rd.nextCursor === null
            ? rd.nextCursor
            : undefined;
        if (
          nextCursor === undefined &&
          page > 1 &&
          previousList &&
          (previousList.totalCount !== totalCount ||
            previousList.revision !== listRevision)
        ) {
          // Older servers still use offsets during a rolling deployment.
          setLoadError("list-changed");
          return;
        }
        loadedList.current = {
          totalCount,
          revision: listRevision,
          filterKey,
          nextCursor,
        };
        setData((previous) => {
          const seen = new Set(
            page === 1 ? [] : previous.items.map((item) => item.id),
          );
          const incoming = (
            rd.explanations as VerseExplanationListItem[]
          ).filter((item) => {
            if (seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
          });
          return {
            items: page === 1 ? incoming : [...previous.items, ...incoming],
            totalCount,
            page,
            pageSize,
            totalPages,
          };
        });
        if (rd.previewPending === true) {
          previewRetry = setTimeout(async () => {
            try {
              const retry = await fetchPage();
              const localized = retry?.returnData || retry?.data;
              if (!active || (retry?.returnCode ?? retry?.status) !== 200 ||
                  localized?.previewPending || localized?.listRevision !== listRevision ||
                  !Array.isArray(localized?.explanations)) return;
              const previews = new Map(
                (localized.explanations as VerseExplanationListItem[]).map(item => [item.id, item.preview]),
              );
              setData(current => ({
                ...current,
                items: current.items.map(item => previews.has(item.id) ? { ...item, preview: previews.get(item.id) } : item),
              }));
            } catch {
              // Keep the source previews if the provider is still unavailable.
            }
          }, 2500);
        }
      } catch {
        if (!active) return;
        setLoadError("request");
      } finally {
        if (active) {
          performance.clearMeasures?.("admin.verse-explanations.page-fetch");
          performance.measure?.("admin.verse-explanations.page-fetch", { start: startedAt });
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      active = false;
      clearTimeout(previewRetry);
    };
  }, [
    page,
    pageSize,
    search,
    bookName,
    chapter,
    verseNumber,
    bibleVersion,
    creatorName,
    revision,
    filterKey,
    requestKey,
  ]);

  const refresh = useCallback(() => {
    setPage(1);
    setRevision((current) => current + 1);
  }, []);
  const retry = () => {
    if (loadError === "list-changed") refresh();
    else setRevision((current) => current + 1);
  };

  const nextCursor = loadedList.current?.nextCursor;
  const hasMore =
    nextCursor === undefined
      ? data.page < data.totalPages
      : nextCursor !== null;
  const loadMore = useCallback(() => {
    if (loading || loadError || !hasMore || searchInput.trim() !== search)
      return;
    setPage((current) => (current === data.page ? current + 1 : current));
  }, [data.page, hasMore, loadError, loading, search, searchInput]);

  const changeBook = useCallback((value: string) => {
    setBookName(value);
    // Chapter choices belong to the selected book, like the Add Explanation form.
    setChapter("");
    setVerseNumber("");
    setPage(1);
  }, []);

  const changeChapter = useCallback((value: string) => {
    setChapter(value);
    setVerseNumber("");
    setPage(1);
  }, []);

  const changeVerse = useCallback((value: string) => {
    setVerseNumber(value);
    setPage(1);
  }, []);

  const changeVersion = useCallback((value: string) => {
    setBibleVersion(value);
    setVerseNumber("");
    setPage(1);
  }, []);

  const changeCreatorName = useCallback((value: string) => {
    setCreatorName(value);
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setBookName("");
    setChapter("");
    setVerseNumber("");
    setBibleVersion(readerVersion);
    setCreatorName("");
    setSearchInput("");
    setSearch("");
    setPage(1);
  }, [readerVersion]);

  const deleteItem = useCallback(
    async (item: VerseExplanationListItem) => {
      setDeleting(item.id);
      try {
        const res = await adminApi.request(
          "bible",
          "delete-verse-explanation",
          { id: item.id },
        );
        if (res?.returnCode === 200 || res?.status === 200) {
          discardVerseExplanationPrefetch();
          toast({
            title: tt("Deleted"),
            description: `${item.bookName} ${item.chapter}:${item.verseNumber} deleted`,
          });
          refresh();
          return true;
        }
        throw new Error(res?.returnMessage || "Failed to delete");
      } catch (e: any) {
        toast({
          title: tt("Error"),
          description: e.message || "Failed to delete",
          variant: "destructive",
        });
        return false;
      } finally {
        setDeleting(null);
      }
    },
    [refresh, toast],
  );

  const viewItem = useCallback(
    (item: VerseExplanationListItem, index?: number) => {
      prefetchVerseExplanationDetail(String(item.id));
      const token = localStorage.getItem(TOKEN_KEY);
      const list = loadedList.current;
      const canRestore = Boolean(
        token && location.key && list?.filterKey === filterKey,
      );
      if (canRestore && token && list) {
        const card = document.getElementById(`verse-explanation-${item.id}`);
        const scrollRoot = card?.closest<HTMLElement>("[data-scroll-root]");
        lastListVisit = {
          locationKey: location.key,
          token,
          data,
          filters: { search, bookName, chapter, verseNumber, bibleVersion, readerVersion, creatorName },
          listRevision: list.revision,
          nextCursor: list.nextCursor,
          scrollTop: scrollRoot?.scrollTop ?? window.scrollY,
        };
      } else if (lastListVisit?.locationKey === location.key) {
        lastListVisit = null;
      }
      const previewText = item.preview?.explanation || item.explanation;
      navigate(VERSE_EXPLANATION_DETAIL_PATH, {
        state: {
          ...verseExplanationDetailState(item, index),
          ...(canRestore && { returnToList: true }),
          ...(previewText && { previewText }),
        },
      });
    },
    [
      navigate,
      location.key,
      filterKey,
      data,
      search,
      bookName,
      chapter,
      verseNumber,
      bibleVersion,
      readerVersion,
      creatorName,
    ],
  );

  const editItem = useCallback(
    (item: VerseExplanationListItem) => {
      discardVerseExplanationPrefetch();
      navigate("/admin/add-verse-explanation", {
        state: { explanationId: item.id },
      });
    },
    [navigate],
  );

  const goBack = useCallback(() => navigate("/admin"), [navigate]);

  // Debounced search
  useEffect(() => {
    const query = searchInput.trim();
    if (query === search) return;
    const t = setTimeout(() => {
      setSearch(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput, search]);

  return {
    data: {
      data,
      loading,
      loadError,
      hasMore,
      search: searchInput,
      page,
      deleting,
      bookName,
      chapter,
      verseNumber,
      bibleVersion,
      readerVersion,
      creatorName,
      restoreId: restore?.restoreId ?? null,
      restoreIndex: restore?.restoreIndex ?? null,
      restoreScrollTop: snapshot?.scrollTop ?? null,
    },
    actions: {
      setSearch: setSearchInput,
      loadMore,
      retry,
      deleteItem,
      viewItem,
      editItem,
      goBack,
      setBookName: changeBook,
      setChapter: changeChapter,
      setVerseNumber: changeVerse,
      setBibleVersion: changeVersion,
      setCreatorName: changeCreatorName,
      clearFilters,
    },
  };
}
