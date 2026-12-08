// DailyVerseDetail — read-only detail view for a daily verse
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { routes } from "@/components/Routes/routes";
import VerseExplanationDetailHeader from "@/features/Admin/components/VerseExplanationDetailHeader";
import { adminApi } from "@/features/Admin/services/adminApi";
import BookOverviewLoading from "@/features/Bible/components/BookOverviewLoading";
import { DailyContentDetailEmpty } from "../components/DailyContentDetailEmpty";
import { DailyVerseStudy } from "../components/DailyVerseStudy";
import { referenceLabel } from "../helpers/editorContent";
import { tt } from '@/components/languages/hardcodedTranslate';
import type { DailyVerseItem, DailyVerseResponse } from "../types";
import "@/features/Bible/theme/bookOverview.css";

function parseId(value: unknown): number | undefined {
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+$/.test(value))) return;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export default function DailyVerseDetail() {
  const { key, state } = useLocation();
  return <DailyVerseDetailRecord key={key} id={parseId(state?.verseId)} />;
}

type DetailState = { status: "loading" | "missing" | "failed" } | { status: "ready"; verse: DailyVerseItem };

function DailyVerseDetailRecord({ id }: { id?: number }) {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [detail, setDetail] = useState<DetailState>({ status: id ? "loading" : "missing" });
  const goBack = () => {
    if (id) navigate(-1);
    else navigate(routes.adminDailyVerses.path);
  };
  useEffect(() => {
    if (!id) return;
    let active = true;
    void adminApi.request<DailyVerseResponse>(
      "admin", "get-all-daily-verses", { id, size: 1 }, { includeLanguage: false },
    ).then(response => {
      if (!active) return;
      if (response?.returnCode === 404) {
        setDetail({ status: "missing" });
      } else if (response?.returnCode !== 200 || !Array.isArray(response.returnData?.content)) {
        setDetail({ status: "failed" });
      } else {
        const verse = response.returnData.content.find(item => parseId(item.id) === id);
        setDetail(verse ? { status: "ready", verse } : { status: "missing" });
      }
    }).catch(() => { if (active) setDetail({ status: "failed" }); });
    return () => { active = false; };
  }, [id, attempt]);

  const verse = detail.status === "ready" ? detail.verse : null;
  const failed = detail.status === "failed";
  if (detail.status !== "loading" && !verse) {
    return (
      <DailyContentDetailEmpty
        icon={BookOpen}
        title={failed ? tt("Failed to load content") : tt("Verse not found")}
        message={failed ? tt("Please try again.") : tt("No verse data was provided.")}
        onBack={goBack}
        onRetry={failed ? () => {
          setDetail({ status: "loading" });
          setAttempt(previous => previous + 1);
        } : undefined}
      />
    );
  }

  const reference = verse ? referenceLabel(verse) : "";
  return (
    <div className="book-prologue-view consumer-book-overview flex h-full flex-col">
      <VerseExplanationDetailHeader
        reference={reference}
        title={tt("Daily Verse")}
        onBack={goBack}
        onEdit={verse ? () => navigate(routes.addDailyVerse.path, { state: { verse } }) : undefined}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {verse ? <DailyVerseStudy verse={verse} reference={reference} /> : <BookOverviewLoading />}
      </div>
    </div>
  );
}
