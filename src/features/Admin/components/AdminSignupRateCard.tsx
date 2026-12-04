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
    { label: tt("This Month"), value: stats?.newUsersThisMonth },
    { label: tt("Today"), value: stats?.newUsersToday },
    { label: tt("Day Average"), value: average },
  ];

  return (
    <section aria-busy={loading} className="flex min-w-0 flex-col rounded-xl border bg-card p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-sans text-sm font-bold leading-tight">{tt("Sign-Up Rate")}</h2>
          <p className="text-xs text-muted-foreground">{tt("New users on the platform")}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-1 flex-col gap-2">
        <dl className="grid grid-cols-3 gap-2 rounded-lg bg-muted/50 px-2 py-1.5">
          {figures.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse border-s ps-2 text-center first:border-s-0 first:ps-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-lg font-extrabold leading-tight tabular-nums sm:text-xl">
                {loading && !stats
                  ? <Skeleton aria-hidden="true" className="mx-auto my-0.5 h-5 w-7 motion-reduce:animate-none" />
                  : typeof value === "number" ? displayNumber(value, lang, { maximumFractionDigits: 1 }) : "—"}
              </dd>
            </div>
          ))}
        </dl>
        {loading && !stats && (
          <Skeleton aria-hidden="true" className="min-h-28 flex-1 motion-reduce:animate-none" />
        )}
        {signups.length > 0 && (
          <AdminSignupChart signups={signups} lang={lang} />
        )}
      </div>
    </section>
  );
}
