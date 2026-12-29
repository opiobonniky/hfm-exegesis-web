// useFavoritesPage — state, effects, and logic for standalone Favorites page
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { useSavedPassages } from "./useSavedPassages";
import { tt } from '@/components/languages/hardcodedTranslate';
import { displayDate, displayDigits } from "@/services/numberLocale/format";

export interface FavoriteItem {
  id: number;
  bookName: string;
  chapter: number;
  verseNumber: number;
  createdOn: string;
}

export function useFavoritesPage() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBook, setFilterBook] = useState("all");
  const [deleting, setDeleting] = useState<number | null>(null);
  const verseTextMap = useSavedPassages(favorites);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sendPostRequest("bible", "get-favorites", { pageSize: 200 });
      const items: FavoriteItem[] = res.returnCode === 200 ? (res.returnData?.favorites || []) : [];
      setFavorites(items.filter(Boolean));

    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const deleteFavorite = useCallback(async (id: number) => {
    setDeleting(id);
    try {
      const res = await sendPostRequest("bible", "delete-favorite", { favoriteId: id });
      if (res.returnCode === 200) {
        setFavorites((p) => p.filter((f) => f.id !== id));
        toast({ title: tt("Favorite removed") });
      }
    } catch { toast({ title: tt("Failed to remove"), variant: "destructive" }); }
    finally { setDeleting(null); }
  }, [toast]);

  const goToReader = useCallback((book: string, ch: number, verse?: number) => {
    navigate("/bible-reader", { state: { book, chapter: ch, verse } });
  }, [navigate]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return favorites.filter((f) => {
      if (filterBook !== "all" && f.bookName !== filterBook) return false;
      if (q) {
        const ref = `${f.bookName} ${f.chapter}:${f.verseNumber}`.toLowerCase();
        if (!ref.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime());
  }, [favorites, searchQuery, filterBook]);

  const formatDate = useCallback((dateString: string | null | undefined): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    const diffMs = Date.now() - date.getTime();
    const days = Math.floor(diffMs / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${displayDigits(days)} days ago`;
    return displayDate(date, undefined, { month: "short", day: "numeric" });
  }, []);

  return {
    data: { t, isRtl, loading, favorites, filtered, searchQuery, filterBook, deleting, verseTextMap },
    actions: { setSearchQuery, setFilterBook, deleteFavorite, goToReader, formatDate, refresh: loadData },
  };
}
