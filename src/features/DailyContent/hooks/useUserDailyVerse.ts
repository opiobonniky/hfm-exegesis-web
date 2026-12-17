import { useActiveBible } from "@/services/activeBible";
// useUserDailyVerse — all state + helpers for the user-facing daily verse page
import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { APP_NAME } from "@/lib/branding";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import type { DailyVerseItem } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { referenceLabel } from '../helpers/editorContent';

export function useUserDailyVerse() {
  const bibleVersion = useActiveBible();
  const { t, isRtl } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [verse, setVerse] = useState<DailyVerseItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const revision = useRef(0);
  const loadVerse = useCallback(
    async (isRefresh = false) => {
      const request = ++revision.current;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await sendPostRequest("bible", "get-todays-verse", { bibleVersion });
        if (request !== revision.current) return;
        if (res?.returnCode === 200 && res?.returnData) {
          const data = res.returnData;
          setVerse({
            ...data,
            verseText: data.verseText || data.text || null,
          });
        } else
          toast({ title: tt("No verse available today"), variant: "destructive" });
      } catch {
        if (request !== revision.current) return;
        toast({ title: tt("Failed to load verse"), variant: "destructive" });
      } finally {
        if (request === revision.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [toast, bibleVersion],
  );
  useEffect(() => {
    setVerse(null);
    loadVerse();
    return () => { revision.current++; };
  }, [loadVerse]);
  // Track scroll for sticky header styling
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => setScrolled(el.scrollTop > 50);
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);
  const handleCopy = useCallback(() => {
    if (!verse) return;
    const ref = referenceLabel(verse);
    const text = verse.verseText
      ? `\u201C${verse.verseText}\u201D \u2014 ${ref}`
      : ref;
    navigator.clipboard
      .writeText(text)
      .then(() => toast({ title: tt("Copied to clipboard") }));
  }, [verse, toast]);
  const handleShare = useCallback(async () => {
    if (!verse) return;
    const ref = referenceLabel(verse);
    const text = `\u201C${verse.verseText || ""}\u201D \u2014 ${ref}\n\nvia ${APP_NAME}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // Dismissing the native share sheet is not a reader-facing error.
      }
    } else {
      navigator.clipboard
        .writeText(text)
        .then(() => toast({ title: tt("Copied to clipboard") }));
    }
  }, [verse, toast]);
  return {
    data: { t, isRtl, verse, loading, refreshing, liked, scrolled, scrollRef, navigate },
    actions: { setLiked, refresh: () => loadVerse(true), handleCopy, handleShare },
  };
}
