import { useState } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDate, displayNumber } from "@/services/numberLocale/format";
import { cn } from "@/lib/utils";
import type { AdminDashboardMetrics } from "../types";

type Signups = NonNullable<AdminDashboardMetrics["dailySignups"]>;

export function AdminSignupChart({ signups, lang }: { signups: Signups; lang: string }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const latest = signups[signups.length - 1];
  if (!latest) return null;
  const selected = signups.find(day => day.date === (hovered ?? focused)) ?? latest;
  const peak = Math.max(...signups.map(day => day.count));
  const step = Math.max(1, Math.ceil(peak / 2));
  const ceiling = step * 2;
  const dateLabel = (date: string, weekday?: "short") =>
    displayDate(date, lang, { month: "short", day: "numeric", weekday, timeZone: "UTC" });
  const ticks = signups.filter((_, i) => i === 0 || i === Math.floor(signups.length / 2) || i === signups.length - 1);

  return (
    <figure className="flex flex-col gap-1.5">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
          <span className="h-2 w-2 rounded-sm bg-sky-600 dark:bg-sky-400" aria-hidden="true" />
          {tt("Daily sign-ups")} · {tt("Last 14 days · UTC")}
        </span>
        <span aria-hidden="true" className="rounded-md bg-muted px-1.5 py-0.5 tabular-nums">
          {dateLabel(selected.date)}: <strong className="text-sky-700 dark:text-sky-300">{displayNumber(selected.count, lang)}</strong>
        </span>
      </figcaption>
      <div className="flex h-[4.5rem] items-stretch gap-2 sm:h-20">
        <div aria-hidden="true" className="flex shrink-0 flex-col justify-between text-end text-[11px] leading-none tabular-nums text-muted-foreground">
          {[ceiling, step, 0].map(tick => <span key={tick}>{displayNumber(tick, lang)}</span>)}
        </div>
        <ul aria-label={tt("Daily sign-ups")} className="relative isolate flex min-w-0 flex-1 gap-1 border-y border-border/80 px-1 before:pointer-events-none before:absolute before:inset-x-0 before:top-1/2 before:-z-10 before:border-t before:border-dashed before:border-border sm:gap-1.5">
          {signups.map(({ date, count }) => (
            <li key={date} className="flex min-w-0 flex-1">
              <button
                type="button"
                aria-label={`${dateLabel(date, "short")}: ${displayNumber(count, lang)}`}
                onPointerEnter={() => setHovered(date)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setFocused(date)}
                onBlur={() => setFocused(null)}
                onClick={event => event.currentTarget.focus()}
                className="relative flex w-full items-end rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 mx-auto w-full max-w-9 rounded-t-sm",
                    count ? "min-h-px bg-sky-500/65 dark:bg-sky-400/65" : "h-px bg-border",
                    date === selected.date && "bg-sky-700 dark:bg-sky-300",
                  )}
                  style={count ? { height: `${count / ceiling * 100}%` } : undefined}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="flex justify-between gap-2 ps-6 text-[11px] leading-none text-muted-foreground">
        {ticks.map(({ date }) => <span key={date}>{dateLabel(date)}</span>)}
      </div>
    </figure>
  );
}
