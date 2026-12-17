import { useActiveBible } from "@/services/activeBible";
// useUserDevotions — all state + helpers for the user-facing daily devotion page
import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { APP_NAME } from "@/lib/branding";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import type { DailyDevotionDetailData } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

export function useUserDevotions() {
  const bibleVersion = useActiveBible();
  const { t, isRtl } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [devotion, setDevotion] = useState<DailyDevotionDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const revision = useRef(0);
  const loadDevotion = useCallback(async (isRefresh = false) => {
    const request = ++revision.current;
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await sendPostRequest("bible", "get-todays-devotion", { bibleVersion });
      if (request !== revision.current) return;
      if (res?.returnCode === 200 && res?.returnData) setDevotion(res.returnData);
      else toast({ title: tt("No devotion available today"), variant: "destructive" });
    } catch {
      if (request === revision.current) toast({ title: tt("Failed to load devotion"), variant: "destructive" });
    } finally {
      if (request === revision.current) { setLoading(false); setRefreshing(false); }
    }
  }, [toast, bibleVersion]);
  useEffect(() => {
    setDevotion(null);
    loadDevotion();
    return () => { revision.current++; };
  }, [loadDevotion]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => setScrolled(el.scrollTop > 50);
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);
  const handleCopy = useCallback(() => {
    if (!devotion) return;
    const ref = devotion.bookName
      ? `${devotion.bookName} ${devotion.chapter}:${devotion.verseNumber}`
      : devotion.title;
    const text = `"${devotion.explanation.slice(0, 200)}..." — ${ref}`;
    navigator.clipboard.writeText(text).then(() =>
      toast({ title: tt("Copied to clipboard") })
    );
  }, [devotion, toast]);
  const handleShare = useCallback(async () => {
    if (!devotion) return;
    const text = `${devotion.title}\n\n${devotion.explanation}\n\nvia ${APP_NAME}`;
    if (navigator.share) {
      try { await navigator.share({ title: devotion.title, text }); } catch {
        // Dismissing the native share sheet is not a reader-facing error.
      }
    } else {
      navigator.clipboard.writeText(text).then(() =>
        toast({ title: tt("Copied to clipboard") })
      );
    }
  }, [devotion, toast]);
  return {
    data: { t, isRtl, devotion, loading, refreshing, liked, scrolled, scrollRef, navigate },
    actions: { setLiked, refresh: () => loadDevotion(true), handleCopy, handleShare },
  };
}
