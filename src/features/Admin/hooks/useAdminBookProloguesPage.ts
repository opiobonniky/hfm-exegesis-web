// useAdminBookProloguesPage — list + CRUD for book prologues (uses bookName as key)
import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "../services/adminApi";
import { ADMIN_BOOK_PROLOGUES_PAGE_SIZE } from "../constants";
import type { AdminBookPrologue as BookPrologue } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

// How close to the end the user must be before the next page is requested.
const LOAD_AHEAD_PX = 800;

export function useAdminBookProloguesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<BookPrologue[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);
  const loadingRef = useRef(false);
  // Refs keep the scroll handlers reading the live page/search instead of a
  // stale closure, so fast scrolling never requests the same page twice.
  const pageRef = useRef(0);
  const hasMoreRef = useRef(true);
  const searchRef = useRef("");
  const requestRef = useRef(0);

  // Delete dialog
  const [deleteItem, setDeleteItem] = useState<BookPrologue | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async (pageNum = 0, query = "", append = false) => {
    if (append) {
      if (loadingMoreRef.current || loadingRef.current) return;
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else {
      loadingRef.current = true;
      setLoading(true);
    }
    const requestId = ++requestRef.current;
    try {
      const res = await adminApi.request("book-prologues", "admin/get-all", {
        page: pageNum,
        pageSize: ADMIN_BOOK_PROLOGUES_PAGE_SIZE,
        search: query.trim() || undefined,
        // Card fields only: no overview prose, chapter events or editor IDs.
        compact: true,
      });
      // A newer search/refresh started while this request was in flight.
      if (requestId !== requestRef.current) return;
      const data = res?.returnData || res?.data;
      const raw: BookPrologue[] = Array.isArray(data) ? data : data?.data || [];
      setItems((previous) => {
        if (!append) return raw;
        // A fast scroll can fire two loads for the same page; never duplicate
        // cards in the grid.
        const seen = new Set(previous.map((item) => item.bookName));
        return [...previous, ...raw.filter((item) => !seen.has(item.bookName))];
      });
      const total = Number(data?.total ?? raw.length);
      // An empty appended page means the list is exhausted even if the server
      // still reports another page, so scrolling never loops forever.
      const more = append && raw.length === 0
        ? false
        : data?.hasNext ?? raw.length === ADMIN_BOOK_PROLOGUES_PAGE_SIZE;
      pageRef.current = pageNum;
      hasMoreRef.current = Boolean(more);
      setTotalCount(total);
      setHasMore(Boolean(more));
    } catch {
      if (requestId === requestRef.current) {
        toast({ title: tt("Failed to load prologues"), variant: "destructive" });
      }
    } finally {
      if (append) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      } else if (requestId === requestRef.current) {
        // A superseded request must not clear the flag of the one that replaced it.
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [toast]);

  useEffect(() => {
    searchRef.current = search;
    const timer = window.setTimeout(() => load(0, search), 250);
    return () => window.clearTimeout(timer);
  }, [search, load]);

  const loadMore = useCallback(() => {
    if (!hasMoreRef.current || loadingMoreRef.current || loadingRef.current) return;
    void load(pageRef.current + 1, searchRef.current, true);
  }, [load]);

  // Infinite scroll: watch the sentinel inside the admin scroll root and also
  // top up whenever the user is within LOAD_AHEAD_PX of the bottom. The effect
  // reruns once the grid (and therefore the sentinel) is mounted — on the first
  // render the page still shows its loading state, so the sentinel ref is null.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const scrollRoot = sentinel.closest("[data-scroll-root]") as HTMLElement | null;

    const nearBottom = () => {
      if (scrollRoot) {
        return scrollRoot.scrollHeight - scrollRoot.scrollTop - scrollRoot.clientHeight < LOAD_AHEAD_PX;
      }
      const doc = document.documentElement;
      return doc.scrollHeight - window.scrollY - window.innerHeight < LOAD_AHEAD_PX;
    };
    const onScroll = () => {
      if (nearBottom()) loadMore();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { root: scrollRoot, rootMargin: `0px 0px ${LOAD_AHEAD_PX}px 0px`, threshold: 0 },
    );
    observer.observe(sentinel);

    // The admin shell scrolls its own [data-scroll-root]; fall back to the
    // window so the page still auto-loads if it is rendered outside the shell.
    const target: HTMLElement | Window = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    // Catch a sentinel that is already in view when this page mounts.
    onScroll();

    return () => {
      observer.disconnect();
      target.removeEventListener("scroll", onScroll);
    };
  }, [items.length, loading, loadMore]);

  useEffect(() => {
    if (!hasMore || loading || loadingMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const scrollRoot = sentinel.closest("[data-scroll-root]") as HTMLElement | null;
    const bottom = scrollRoot ? scrollRoot.getBoundingClientRect().bottom : window.innerHeight;
    if (sentinel.getBoundingClientRect().top <= bottom + LOAD_AHEAD_PX) loadMore();
  }, [items.length, hasMore, loading, loadingMore, loadMore]);

  const refresh = useCallback(() => {
    pageRef.current = 0;
    hasMoreRef.current = true;
    load(0, searchRef.current);
  }, [load]);

  const handleDelete = useCallback(async () => {
    if (!deleteItem) return;
    setDeleting(deleteItem.bookName);
    try {
      const res = await adminApi.request("book-prologues", "admin/delete", {
        bookName: deleteItem.bookName,
      });
      if (res?.returnCode === 200 || res?.status === 200) {
        toast({ title: tt("Deleted") });
        setDeleteItem(null);
        refresh();
      } else {
        throw new Error(res?.returnMessage || "Failed to delete");
      }
    } catch {
      toast({ title: tt("Delete failed"), variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  }, [deleteItem, toast, refresh]);

  return {
    data: {
      items,
      loading,
      loadingMore,
      search,
      hasMore,
      totalCount,
      deleting,
      sentinelRef,
      deleteItem,
    },
    actions: {
      loadMore,
      setSearch,
      setDeleteItem,
      refresh,
      handleDelete,
    },
  };
}
