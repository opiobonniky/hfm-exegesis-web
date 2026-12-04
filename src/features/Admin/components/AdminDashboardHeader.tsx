import { CalendarDays } from "lucide-react";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDate } from "@/services/numberLocale/format";

export function AdminDashboardHeader({ name }: { name?: string }) {
  const { lang } = useLanguage();
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? tt("Good morning") : hour < 18 ? tt("Good afternoon") : tt("Good evening");

  return (
    <header className="flex flex-wrap items-end justify-between gap-2 border-b pb-3">
      <div className="min-w-0">
        <h1 className="font-sans text-2xl font-semibold tracking-tight">{tt("Dashboard")}</h1>
        <p className="mt-0.5 break-words text-sm text-muted-foreground">
          <bdi>{greeting}{name ? <>, <bdi>{name}</bdi></> : null}</bdi>
        </p>
      </div>
      <time dateTime={now.toISOString()} className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2.5 py-1.5 text-xs font-medium">
        <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
        {displayDate(now, lang, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
      </time>
    </header>
  );
}
