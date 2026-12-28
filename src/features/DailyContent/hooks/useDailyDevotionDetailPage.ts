import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { fmtDate } from "../helpers/contentDetailHelpers";
import type { DailyDevotionDetailData } from "../types";

export function useDailyDevotionDetailPage() {
  const navigate = useNavigate();
  const devotion: DailyDevotionDetailData | null = useLocation().state?.devotion ?? null;

  const goBack = useCallback(() => navigate(-1), [navigate]);
  const editDevotion = useCallback(() => {
    if (devotion) {
      navigate("/add-daily-devotion", { state: { devotion } });
    }
  }, [devotion, navigate]);

  const reference = devotion?.bookName
    ? `${devotion.bookName} ${devotion.chapter || ""}:${devotion.verseNumber || ""}`
    : null;

  return {
    data: {
    devotion,
    goBack,
    editDevotion,
    reference,
    headerTitle: devotion?.title || "Daily Devotion",
    subtitle: fmtDate(devotion?.displayDate || null) || "",
    },
    actions: { goBack, editDevotion },
  };
}
