// AdminDashboard — thin page composing hook + components (no inline HTML)
"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { useAdminDashboardPage } from "../hooks/useAdminDashboardPage";
import { AdminDashboardHeader } from "../components/AdminDashboardHeader";
import { AdminDashboardStats } from "../components/AdminDashboardStats";
import { AdminDashboardTools } from "../components/AdminDashboardTools";
import { AdminDashboardQuickActions } from "../components/AdminDashboardQuickActions";
import { AdminDashboardSummary } from "../components/AdminDashboardSummary";
import { AdminSignupRateCard } from "../components/AdminSignupRateCard";

const AdminDashboard = () => {
  const { data, actions } = useAdminDashboardPage();
  const { userInfo } = useAuth();
  const { isRtl } = useLanguage();

  return (
    <div
      className="flex min-h-full flex-col bg-background p-3 sm:p-4 lg:px-6 lg:py-2 xl:py-4"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 lg:flex-1 lg:gap-2 xl:gap-3">
        <AdminDashboardHeader name={userInfo?.firstName || userInfo?.username} />
        {data.loading && <span role="status" className="sr-only">{tt("Loading dashboard…")}</span>}
        {data.failed && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-card p-3 text-sm">
            {tt("Could not load dashboard statistics.")}
            <Button type="button" variant="outline" size="sm" onClick={actions.loadStats}>{tt("Retry")}</Button>
          </div>
        )}
        <AdminDashboardStats stats={data.stats} loading={data.loading} />
        <div className="grid gap-3 lg:flex-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <AdminSignupRateCard stats={data.stats} loading={data.loading} />
          <AdminDashboardSummary stats={data.stats} loading={data.loading} />
        </div>
        <AdminDashboardTools />
        <AdminDashboardQuickActions />
      </div>
    </div>
  );
};

export default AdminDashboard;
