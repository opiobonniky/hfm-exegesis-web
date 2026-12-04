import { Crown, ShieldCheck, UserCheck, Users } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminDashboardMetrics } from "../types";

const metrics = [
  { key: "totalUsers", label: () => tt("Total Users"), icon: Users },
  { key: "activeUsers", label: () => tt("Active Accounts"), icon: UserCheck },
  { key: "verifiedUsers", label: () => tt("Verified"), icon: ShieldCheck },
  { key: "adminCount", label: () => tt("Admins"), icon: Crown },
] as const;

export function AdminDashboardStats({ stats, loading }: { stats: AdminDashboardMetrics | null; loading: boolean }) {
  const { lang } = useLanguage();

  return (
    <dl aria-label={tt("Platform statistics")} aria-busy={loading} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map(({ key, label, icon: Icon }) => (
        <div key={key} className="min-w-0 rounded-xl border bg-card p-3">
          <dt className="flex items-start justify-between gap-2 text-xs font-medium text-muted-foreground">
            {label()}
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
          </dt>
          <dd className="mt-1 min-h-8 break-words text-2xl font-semibold leading-8 tracking-tight tabular-nums">
            {loading && !stats
              ? <Skeleton aria-hidden="true" className="h-5 w-9 translate-y-1 motion-reduce:animate-none" />
              : typeof stats?.[key] === "number" ? displayNumber(stats[key], lang) : "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
