import { useRouteData } from "@/hooks/useRouteData";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/components/languages/languageProvider";
import { useReadingPlanApi } from "../services";
import type { PlanDetail, PlanDetailDay } from "../types";


export function usePlanDetailPage() {
  const params = useRouteData();
  const planId = params.get("planId") ?? undefined;
  const { toast } = useToast();
  const navigate = useNavigate();
  const { userInfo } = useAuth();
  const { t, isRtl, lang } = useLanguage();
  const isAdmin = userInfo?.userRole === 1;
  const api = useReadingPlanApi();

  const [plan, setPlan] = useState<PlanDetail | null>(null);
  const [adminStats, setAdminStats] = useState<any>(null);
  const [days, setDays] = useState<PlanDetailDay[]>([]);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [loadingAdminStats, setLoadingAdminStats] = useState(false);
  const [userSearchTerm, setUserSearchFilter] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "schedule" | "quiz" | "admin">("overview");

  const filteredUsers = useMemo(() => {
    if (!adminStats?.users) return [];
    if (!userSearchTerm.trim()) return adminStats.users;
    const term = userSearchTerm.toLowerCase().trim();
    return adminStats.users.filter((u: any) =>
      u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term) || u.username?.toLowerCase().includes(term)
    );
  }, [adminStats?.users, userSearchTerm]);

  const completedDayNums: Set<number> = useMemo(() => {
    try { if (plan?.completed_days_json) return new Set(JSON.parse(plan.completed_days_json)); } catch { /* noop */ }
    return new Set();
  }, [plan?.completed_days_json]);

  const loadAdminStats = useCallback(async () => {
    if (!isAdmin || !planId) return;
    setLoadingAdminStats(true);
    try {
      const resp = await api.getAdminStats(planId);
      if (resp.returnCode === 200) setAdminStats(resp.returnData);
    } catch (e) {
      console.error("Admin stats error:", e);
    } finally {
      setLoadingAdminStats(false);
    }
  }, [planId, isAdmin, api]);

  const loadPlan = useCallback(async () => {
    setLoadingPlan(true);
    try {
      const resp = await api.getPlanDetail(planId ?? "");
      if (resp.returnCode === 200 && resp.returnData) {
        const rawData = resp.returnData;
        const data: PlanDetail = {
          ...rawData,
          planId: rawData.planId ?? rawData.plan_id ?? planId ?? "",
          plan_id: rawData.plan_id ?? rawData.planId ?? planId ?? "",
        };
        setPlan(data);
        if (data.days && Array.isArray(data.days)) {
          const mapped: PlanDetailDay[] = data.days.map((d: any) => ({
            dayNumber: d.dayNumber ?? d.day_number,
            chapters: d.chapters ?? (d.book ? [{ book: d.book, chapter: d.chapterStart ?? d.chapter }] : []),
            reflectionQuestions: d.reflectionQuestions ?? d.reflection_questions ?? [],
            quizQuestions: d.quizQuestions ?? d.quiz_questions ?? [],
            exists: d.exists ?? true,
          }));
          setDays(mapped);
        }
        if (isAdmin) loadAdminStats();
      } else {
        toast({ title: t.readingPlan?.toastLoadError || "Failed to load plan", description: resp.returnMessage, variant: "destructive" });
      }
    } catch (e: any) {
      toast({ title: t.readingPlan?.toastNetworkError || "Network error", description: e.message, variant: "destructive" });
    } finally {
      setLoadingPlan(false);
    }
  }, [planId, toast, isAdmin, loadAdminStats, t, api]);

  useEffect(() => { loadPlan(); }, [loadPlan]);

  const totalReflections = days.reduce((s, d) => s + d.reflectionQuestions.filter((r) => r.trim()).length, 0);
  const configuredDays = days.filter((d) => d.exists).length;
  const allQuizDays = days.filter((d) => d.exists && d.quizQuestions.length > 0);
  const totalQuizCount = days.reduce((s, d) => s + d.quizQuestions.length, 0);
  const configuredPct = plan && plan.total_days > 0 ? Math.round((configuredDays / plan.total_days) * 100) : 0;

  const loadingMessage = useMemo(() => t.readingPlan?.loadingPlan || "Loading plan...", [t]);
  const planNotFoundMessage = useMemo(() => t.readingPlan?.planNotFound || "Plan not found", [t]);

  const pct = useMemo(() => Math.round(plan?.completion_percentage ?? 0), [plan]);

  const displayQuizAccuracy = useMemo(() => {
    return isAdmin && adminStats ? adminStats.globalQuizAccuracy : Math.round(plan?.quiz_accuracy_percentage ?? 0);
  }, [isAdmin, adminStats, plan]);

  const displayAnsweredQuestions = useMemo(() => {
    return isAdmin && adminStats ? adminStats.totalQuizAnswers : (plan?.user_answered_questions ?? 0);
  }, [isAdmin, adminStats, plan]);

  const displayCorrectAnswers = useMemo(() => {
    return isAdmin && adminStats ? adminStats.totalQuizCorrect : (plan?.user_correct_answers ?? 0);
  }, [isAdmin, adminStats, plan]);

  const displayWrongAnswers = useMemo(() => {
    return (displayAnsweredQuestions as number) - (displayCorrectAnswers as number);
  }, [displayAnsweredQuestions, displayCorrectAnswers]);

  return {
    data: {
      plan,
      adminStats,
      days,
      loadingPlan,
      loadingAdminStats,
      userSearchTerm,
      activeTab,
      filteredUsers,
      completedDayNums,
      totalReflections,
      configuredDays,
      allQuizDays,
      totalQuizCount,
      configuredPct,
      loadingMessage,
      planNotFoundMessage,
      pct,
      displayQuizAccuracy,
      displayAnsweredQuestions,
      displayCorrectAnswers,
      displayWrongAnswers,
      isAdmin,
      navigate,
      t,
      isRtl,
      lang,
    },
    actions: {
      setUserSearchFilter,
      setActiveTab,
    },
  };
}
