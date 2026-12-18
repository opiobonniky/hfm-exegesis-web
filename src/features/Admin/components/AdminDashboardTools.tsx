import { BookOpen, CalendarDays, ChevronRight, CreditCard, Download, LayoutGrid, Lightbulb, ScrollText } from "lucide-react";
import { Link } from "react-router-dom";
import { ADMIN_TOOLS } from "../constants";
import { tt } from "@/components/languages/hardcodedTranslate";

const icons = { BookOpen, CalendarDays, CreditCard, Download, Lightbulb, ScrollText };

export function AdminDashboardTools() {
  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-violet-200/70 bg-card p-4 dark:border-violet-500/25 sm:p-5">
      <h2 className="flex items-center gap-2.5 font-sans text-base font-semibold">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        </span>
        {tt("Management Tools")}
      </h2>
      <div className="mt-3 grid flex-1 gap-2 sm:grid-cols-2">
        {ADMIN_TOOLS.map(tool => {
          const Icon = icons[tool.icon as keyof typeof icons];
          return (
            <Link key={tool.path} to={tool.path} className="flex min-h-14 items-center gap-2.5 rounded-lg bg-violet-50/75 px-3 py-2 transition-colors hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring dark:bg-violet-500/10 dark:hover:bg-violet-500/20">
              <Icon className="h-4 w-4 shrink-0 text-violet-700 dark:text-violet-300" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-sm font-medium leading-tight">{tt(tool.title)}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{tt(tool.description)}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
