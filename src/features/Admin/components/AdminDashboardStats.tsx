import { Crown, ShieldCheck, UserCheck, Users } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AdminDashboardMetrics } from "../types";

const metrics = [
  {
    key: "totalUsers", label: () => tt("Total Users"), icon: Users,
    card: "border-sky-200/80 from-sky-100/75 dark:border-sky-500/25 dark:from-sky-500/15",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  },
  {
    key: "activeUsers", label: () => tt("Active Accounts"), icon: UserCheck,
    card: "border-emerald-200/80 from-emerald-100/75 dark:border-emerald-500/25 dark:from-emerald-500/15",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  {
    key: "verifiedUsers", label: () => tt("Verified"), icon: ShieldCheck,
    card: "border-violet-200/80 from-violet-100/75 dark:border-violet-500/25 dark:from-violet-500/15",
    badge: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  },
  {
    key: "adminCount", label: () => tt("Admins"), icon: Crown,
    card: "border-amber-200/80 from-amber-100/75 dark:border-amber-500/25 dark:from-amber-500/15",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  },
] as const;

export function AdminDashboardStats({ stats, loading }: { stats: AdminDashboardMetrics | null; loading: boolean }) {
  const { lang } = useLanguage();

  return (
    <dl aria-label={tt("Platform statistics")} aria-busy={loading} className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {metrics.map(({ key, label, icon: Icon, card, badge }) => (
        <div key={key} className={cn("min-w-0 rounded-xl border bg-card bg-gradient-to-br to-transparent p-3 sm:p-4", card)}>
          <dt className="flex min-h-7 items-start justify-between gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
            {label()}
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-md", badge)}>
              <Icon aria-hidden="true" className="h-4 w-4" />
            </span>
          </dt>
          <dd className="min-h-8 break-words text-2xl font-semibold leading-8 tracking-tight tabular-nums">
            {loading && !stats
              ? <Skeleton aria-hidden="true" className="h-5 w-9 translate-y-1 motion-reduce:animate-none" />
              : typeof stats?.[key] === "number" ? displayNumber(stats[key], lang) : "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
