import { UserPlus } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import type { AdminDashboardMetrics } from "../types";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminSignupChart } from "./AdminSignupChart";

export function AdminSignupRateCard({ stats, loading }: { stats: AdminDashboardMetrics | null; loading: boolean }) {
  const { lang } = useLanguage();
  const signups = stats?.dailySignups ?? [];
  const average = stats?.signupDailyAverage ??
    (stats ? stats.newUsersThisMonth / new Date().getUTCDate() : undefined);
  const figures = [
    { label: tt("Today"), value: stats?.newUsersToday },
    { label: tt("This Month"), value: stats?.newUsersThisMonth },
    { label: tt("Day Average"), value: average },
  ];

  return (
    <section aria-busy={loading} className="min-w-0 space-y-3 rounded-xl border border-sky-200/70 bg-card p-4 dark:border-sky-500/25 sm:p-5">
      <h2 className="flex items-center gap-2.5 font-sans text-base font-semibold">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
        </span>
        {tt("Sign-Up Rate")}
      </h2>
      <dl className="grid grid-cols-3 gap-2 rounded-lg bg-sky-50 px-3 py-2 dark:bg-sky-500/10">
        {figures.map(({ label, value }) => (
          <div key={label} className="min-w-0 space-y-0.5 border-s ps-3 first:border-s-0 first:ps-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-words text-lg font-semibold leading-tight tabular-nums sm:text-xl">
              {loading && !stats
                ? <Skeleton aria-hidden="true" className="my-0.5 h-5 w-7 motion-reduce:animate-none" />
                : typeof value === "number" ? displayNumber(value, lang, { maximumFractionDigits: 1 }) : "—"}
            </dd>
          </div>
        ))}
      </dl>
      {loading && !stats && (
        <Skeleton aria-hidden="true" className="h-28 motion-reduce:animate-none sm:h-32" />
      )}
      {signups.length > 0 && (
        <AdminSignupChart signups={signups} lang={lang} />
      )}
    </section>
  );
}
