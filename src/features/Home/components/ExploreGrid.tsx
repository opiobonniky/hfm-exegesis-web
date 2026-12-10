import { ArrowUpRight, BookOpen, CalendarDays, Microscope, PenLine, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { tt } from '@/components/languages/hardcodedTranslate';

const ITEMS = [
  { label: tt("Bible Reader"), sub: "Read and study", icon: BookOpen, route: routes.bibleReader.path },
  { label: tt("Daily Verse"), sub: "Today's word", icon: Sun, route: routes.userDailyVerse.path },
  { label: tt("Reading Plans"), sub: "Guided journeys", icon: CalendarDays, route: routes.userPlans.path },
  { label: tt("Word Study"), sub: "Explore meaning", icon: Microscope, route: routes.dictionary.path },
  { label: tt("My Journal"), sub: "Reflect and write", icon: PenLine, route: routes.journal.path },
];

export function ExploreGrid() {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#946b30] dark:text-[#d9b879]">{tt("Study library")}</p>
          <h2 className="mt-1 font-serif text-xl font-semibold leading-tight text-[#173346] sm:text-2xl dark:text-[#f5f0e5]">{tt("Choose a place to begin")}</h2>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">{tt("Six ways to go deeper")}</span>
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#d8d2c4] bg-[#e2ddd2] [@container(min-width:33rem)]:grid-cols-3 dark:border-white/10 dark:bg-white/10">
        {ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.route)}
            className="group min-h-24 min-w-0 bg-[#faf8f2] p-3 text-start transition-colors hover:bg-[#f0ece2] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:p-3.5 dark:bg-[#111b24] dark:hover:bg-[#192731]"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#ebe6da] text-[#173346] dark:bg-white/10 dark:text-[#d7aa62]">
                <item.icon className="size-4" strokeWidth={1.8} />
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/30 transition-colors group-hover:text-[#946b30]" />
            </div>
            <p className="break-words text-sm font-semibold leading-tight text-foreground">{item.label}</p>
            <p className="mt-1 break-words text-xs leading-tight text-muted-foreground">{item.sub}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
