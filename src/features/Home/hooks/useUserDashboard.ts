import { activeBible, useActiveBible } from "@/services/activeBible";
// Home useUserDashboard — useUserDashboard state and API logic
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/components/languages/languageProvider";
import { getCurrentSession, getSessionHistory, type ExegesisSession } from "@/services/exegesisApi";
import { homeApi } from "../services/homeApi";

import type {
  UserDashboardActivity,
  UserDashboardDevotion,
  UserDashboardJournalEntry,
  UserDashboardPlan,
  UserDashboardStats,
  UserDashboardVerse,
} from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

interface RecentActivityResponse {
  id: string | number;
  type: string;
  book?: string;
  chapter?: number;
  verse?: number;
  time?: string;
}

export function useUserDashboard() {
  const navigate = useNavigate();
  const { userInfo } = useAuth();
  const { isRtl } = useLanguage();
  const [dailyVerse, setDailyVerse] = useState<UserDashboardVerse | null>(null);
  const [readingPlans, setReadingPlans] = useState<UserDashboardPlan[]>([]);
  const [stats, setStats] = useState<Partial<UserDashboardStats>>({});
  const [recentActivity, setRecentActivity] = useState<UserDashboardActivity[]>([]);
  const [lastRead, setLastRead] = useState<UserDashboardActivity | null>(null);
  const [currentSession, setCurrentSession] = useState<ExegesisSession | null>(null);
  const [dailyDevotion, setDailyDevotion] = useState<UserDashboardDevotion | null>(null);
  const [latestEntry, setLatestEntry] = useState<UserDashboardJournalEntry | null>(null);
  const edition = useActiveBible();
  useEffect(() => {
    let active = true;
    setDailyVerse(null);
    setDailyDevotion(null);

    // Each card updates independently; a slow or failed request affects only that card.
    function load<T>(request: Promise<T>, apply: (response: T) => void) {
      void request.then(response => {
        if (active && edition === activeBible()) apply(response);
      }).catch(error => console.error("[Dashboard]", error));
    }

    load(homeApi.getUserDashboard(), ({ returnCode, returnData: d }) => {
      if (returnCode !== 200 || !d) return;
      setStats(previous => ({
        ...previous,
        chaptersRead: d.chaptersRead ?? 0,
        highlights: d.highlights ?? 0,
        notes: d.notes ?? 0,
        favorites: d.favorites ?? 0,
      }));
    });
    load(homeApi.getJournalStats(), ({ returnCode, returnData }) => {
      if (returnCode === 200) setStats(previous => ({ ...previous, journalEntries: returnData?.totalEntries ?? 0 }));
    });
    load(homeApi.getRecentActivity(), activityRes => {
      if (activityRes.returnCode !== 200 || !Array.isArray(activityRes.returnData)) return;
      setRecentActivity(activityRes.returnData.map((activity: RecentActivityResponse) => ({
        id: String(activity.id),
        type: activity.type,
        title: activity.book || "Activity",
        description: activity.type,
        updatedOn: activity.time || "",
        bookName: activity.type === "plan" ? undefined : activity.book,
        chapter: activity.type === "plan" ? undefined : activity.chapter,
        verseNumber: activity.type === "plan" ? undefined : activity.verse,
      })));
    });
    load(homeApi.getUserPlans(), plansRes => {
      if (plansRes.returnCode !== 200) return;
      const plans = Array.isArray(plansRes.returnData)
        ? plansRes.returnData
        : Array.isArray((plansRes.returnData as { plans?: unknown } | undefined)?.plans)
          ? (plansRes.returnData as { plans: UserDashboardPlan[] }).plans
          : [];
      setReadingPlans(plans.slice(0, 3));
    });
    load(homeApi.getReadHistory(), ({ returnCode, returnData }) => {
      const hist = returnData?.readHistories?.[0];
      if (returnCode !== 200 || !hist) return;
      const lastRead: UserDashboardActivity = {
        id: String(hist.id ?? ""),
        type: "read",
        title: hist.bookName,
        description: tt("Continue reading"),
        updatedOn: hist.updatedOn || hist.createdOn,
        bookName: hist.bookName,
        chapter: hist.chapter,
      };
      setLastRead(lastRead);
    });
    load(homeApi.getLatestJournal(), ({ returnCode, returnData }) => {
      if (returnCode === 200) setLatestEntry(returnData?.entries?.[0] ?? null);
    });
    load(homeApi.getTodaysVerse(), ({ returnCode, returnData: v }) => {
      if (returnCode !== 200 || !v) return;
      setDailyVerse({
        id: v.id,
        bookName: v.bookName,
        chapter: v.chapter,
        verseNumber: v.verseNumber,
        verseText: v.verseText ?? v.verse_text ?? v.text ?? "",
        reflection: v.reflection ?? "",
        displayDate: v.displayDate ?? "",
      });
    });
    load(getCurrentSession().then(async session =>
      session ?? (await getSessionHistory(0, 1))?.data[0] ?? null
    ), setCurrentSession);
    load(homeApi.getTodaysDevotion(), res => {
      if (res.returnCode === 200) setDailyDevotion(res.returnData);
    });
    return () => { active = false; };
  }, [edition]);

  // ── Derived values ──
  const name = userInfo?.firstName || userInfo?.lastName || userInfo?.username || "Friend";
  const initial = name.charAt(0).toUpperCase();

  return {
    data: {
      isRtl, name, initial, dailyVerse, readingPlans, stats, recentActivity,
      lastRead, currentSession, dailyDevotion, latestEntry,
    },
    actions: { navigate },
  };
}

export type UserDashboardPageModel =
  ReturnType<typeof useUserDashboard>["data"] &
  ReturnType<typeof useUserDashboard>["actions"];
