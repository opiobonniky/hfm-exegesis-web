// UserDashboard — thin compositor, no logic in page
"use client";

import { useUserDashboard } from "../hooks/useUserDashboard";
import {
  DashboardSkeleton,
  HeroSection,
  DashboardBody,
} from "../components";

export default function UserDashboard() {
  const { data, actions } = useUserDashboard();
  const d = { ...data, ...actions };

  if (d.loading) return <DashboardSkeleton />;

  return (
    <div
      dir={d.isRtl ? "rtl" : "ltr"}
      className="min-h-full min-w-0 bg-[#f3f0e8] text-foreground [container-type:inline-size] dark:bg-[#0d141b]"
    >
      <HeroSection userName={d.name} initial={d.initial} verse={d.dailyVerse} />
      <DashboardBody model={d} />
    </div>
  );
}
