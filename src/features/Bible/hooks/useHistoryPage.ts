// useHistoryPage — state, effects, and logic for standalone History page
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { tt } from '@/components/languages/hardcodedTranslate';
import { displayDate, displayDigits } from "@/services/numberLocale/format";

export interface HistoryItem {
  id: number;
  bookName: string;
  chapter: number;
  verseNumber?: number;
  lastVerse?: number;
  createdOn: string;
  lastRead?: string;
}

interface DeleteModal {
  visible: boolean;
  type: "single" | "all" | null;
  itemId?: number;
  itemName?: string;
}

export function useHistoryPage() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBook, setFilterBook] = useState("all");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [clearingAll, setClearingAll] = useState(false);
  const [deleteModal, setDeleteModal] = useState<DeleteModal>({
    visible: false,
    type: null,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sendPostRequest("bible", "get-read-history", { pageSize: 200 });
      const items: HistoryItem[] = res.returnCode === 200 ? (res.returnData?.readHistories || []) : [];
      setHistory(items.filter(Boolean));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const deleteItem = useCallback(async (id: number) => {
    setDeleting(id);
    try {
      const res = await sendPostRequest("bible", "delete-read-history", { readHistoryIds: [id] });
      if (res.returnCode === 200) {
        setHistory((p) => p.filter((h) => h.id !== id));
        toast({ title: tt("History item removed") });
      }
    } catch {
      toast({ title: tt("Failed to delete"), variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  }, [toast]);

  const clearAll = useCallback(async () => {
    setClearingAll(true);
    try {
      const ids = history.map((h) => h.id);
      const res = await sendPostRequest("bible", "delete-read-history", { readHistoryIds: ids });
      if (res.returnCode === 200) {
        setHistory([]);
        toast({ title: tt("History cleared") });
      }
    } catch {
      toast({ title: tt("Failed to clear history"), variant: "destructive" });
    } finally {
      setClearingAll(false);
      setDeleteModal({ visible: false, type: null });
    }
  }, [history, toast]);

  const confirmDelete = useCallback(() => {
    if (deleteModal.type === "all") {
      clearAll();
    } else if (deleteModal.type === "single" && deleteModal.itemId) {
      deleteItem(deleteModal.itemId);
      setDeleteModal({ visible: false, type: null });
    }
  }, [deleteModal, clearAll, deleteItem]);

  const goToReader = useCallback((book: string, ch: number, verse?: number) => {
    navigate("/bible-reader", { state: { book, chapter: ch, verse } });
  }, [navigate]);

  const openClearAllDialog = useCallback(() => {
    setDeleteModal({ visible: true, type: "all" });
  }, []);

  const openDeleteDialog = useCallback((item: HistoryItem) => {
    setDeleteModal({
      visible: true,
      type: "single",
      itemId: item.id,
      itemName: `${item.bookName} ${item.chapter}`,
    });
  }, []);

  const closeDeleteDialog = useCallback(() => {
    setDeleteModal({ visible: false, type: null });
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return history.filter((h) => {
      if (filterBook !== "all" && h.bookName !== filterBook) return false;
      if (q) {
        const ref = `${h.bookName} ${h.chapter}`.toLowerCase();
        if (!ref.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdOn || a.lastRead || 0).getTime();
      const dateB = new Date(b.createdOn || b.lastRead || 0).getTime();
      return dateB - dateA;
    });
  }, [history, searchQuery, filterBook]);

  const grouped = useMemo(() => {
    const groups: Record<string, HistoryItem[]> = {};
    for (const item of filtered) {
      const date = new Date(item.createdOn || item.lastRead || 0);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let key: string;
      if (date.toDateString() === today.toDateString()) {
        key = "Today";
      } else if (date.toDateString() === yesterday.toDateString()) {
        key = "Yesterday";
      } else {
        key = displayDate(date, undefined, { month: "long", day: "numeric", year: "numeric" });
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return groups;
  }, [filtered]);

  const formatTimeAgo = useCallback((dateString: string | null | undefined): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${displayDigits(mins)}m ago`;
    if (hours < 24) return `${displayDigits(hours)}h ago`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `${displayDigits(days)}d ago`;
    return displayDate(date, undefined, { month: "short", day: "numeric" });
  }, []);

  return {
    data: {
      t, isRtl, loading, history, filtered, grouped, searchQuery, filterBook, deleting,
      clearingAll, deleteModal,
      deleteDialogTitle: deleteModal.type === "all" ? "Clear All History" : "Delete History Item",
      deleteDialogDescription: deleteModal.type === "all"
      ? `This will permanently delete all ${history.length} reading history items. This action cannot be undone.`
      : `Remove "${deleteModal.itemName}" from your reading history?`,
      deleteDialogConfirmLabel: deleteModal.type === "all" ? "Clear All" : "Delete",
    },
    actions: {
      setSearchQuery, setFilterBook, confirmDelete, goToReader, formatTimeAgo, refresh: loadData,
      openClearAllDialog, openDeleteDialog, closeDeleteDialog,
    },
  };
}
