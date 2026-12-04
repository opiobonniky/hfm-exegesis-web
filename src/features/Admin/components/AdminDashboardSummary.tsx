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
    <section aria-busy={loading} className="flex flex-col rounded-xl border bg-card p-3 sm:p-4">
      <h2 className="flex items-center gap-2 font-sans text-sm font-bold">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Layers className="h-4 w-4" aria-hidden="true" />
        </span>
        {tt("Quick Summary")}
      </h2>
      <div className="mt-2 grid flex-1 divide-y">
        {items.map(({ label, count, icon: Icon, path }) => (
          <Link key={path} to={path} className="flex min-h-11 min-w-0 items-center gap-2 px-1.5 py-1 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
            <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-xs font-medium text-muted-foreground">{label}</span>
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
