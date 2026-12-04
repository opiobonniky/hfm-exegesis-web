import { BookOpen, Bookmark, CreditCard, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import type { AdminDashboardMetrics } from "../types";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboardSummary({ stats, loading }: { stats: AdminDashboardMetrics | null; loading: boolean }) {
  const { lang } = useLanguage();
  const items = [
    { label: tt("Published Daily Content"), count: stats?.publishedDailyContent, icon: BookOpen, path: routes.adminDailyContent.path },
    { label: tt("Active Subscriptions"), count: stats?.activeSubscriptions, icon: CreditCard, path: routes.adminSubscriptions.path },
    { label: tt("Reading Plans"), count: stats?.totalPlans, icon: Bookmark, path: routes.readingPlans.path },
  ];

  return (
    <section aria-busy={loading} className="flex flex-col rounded-xl border border-emerald-200/70 bg-card p-4 dark:border-emerald-500/25 sm:p-5">
      <h2 className="flex items-center gap-2.5 font-sans text-base font-semibold">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
          <Layers className="h-4 w-4" aria-hidden="true" />
        </span>
        {tt("Quick Summary")}
      </h2>
      <div className="mt-3 grid flex-1 auto-rows-fr divide-y">
        {items.map(({ label, count, icon: Icon, path }) => (
          <Link key={path} to={path} className="flex min-h-12 min-w-0 items-center gap-2.5 px-1.5 py-2 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
            <Icon className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-sm font-medium text-muted-foreground">{label}</span>
            <div className="text-lg font-semibold leading-tight tabular-nums">
              {loading && !stats
                ? <Skeleton aria-hidden="true" className="my-0.5 h-5 w-7 motion-reduce:animate-none" />
                : typeof count === "number" ? displayNumber(count, lang) : "—"}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
