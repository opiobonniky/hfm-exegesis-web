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
      className="min-h-full bg-background px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 sm:gap-6">
        <AdminDashboardHeader name={userInfo?.firstName || userInfo?.username} />
        {data.loading && <span role="status" className="sr-only">{tt("Loading dashboard…")}</span>}
        {data.failed && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-card p-3 text-sm">
            {tt("Could not load dashboard statistics.")}
            <Button type="button" variant="outline" size="sm" onClick={actions.loadStats}>{tt("Retry")}</Button>
          </div>
        )}
        <AdminDashboardStats stats={data.stats} loading={data.loading} />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <AdminSignupRateCard stats={data.stats} loading={data.loading} />
          <AdminDashboardSummary stats={data.stats} loading={data.loading} />
        </div>
        <div className="grid gap-4 border-t pt-5 sm:pt-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
          <AdminDashboardTools />
          <AdminDashboardQuickActions />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
