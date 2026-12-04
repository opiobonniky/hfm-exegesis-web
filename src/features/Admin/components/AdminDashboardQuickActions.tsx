import { BookMarked, BookOpen, BookText, Flag, Sun, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { tt } from "@/components/languages/hardcodedTranslate";
import { ADMIN_QUICK_ACTIONS } from "../constants";

const icons = { BookMarked, BookOpen, BookText, Flag, Sun, Users };

export function AdminDashboardQuickActions() {
  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-amber-200/80 bg-card p-4 dark:border-amber-500/25 sm:p-5">
      <h2 className="flex items-center gap-2.5 font-sans text-base font-semibold">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
          <Zap className="h-4 w-4" aria-hidden="true" />
        </span>
        {tt("Quick Actions")}
      </h2>
      <div className="mt-3 grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
        {ADMIN_QUICK_ACTIONS.map(action => {
          const Icon = icons[action.icon];
          return (
            <Link
              key={action.path}
              to={action.path}
              className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg bg-amber-50/75 px-2.5 py-2 text-start text-xs font-medium leading-snug hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-amber-500/10 dark:hover:bg-amber-500/20"
            >
              <Icon className="h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300" aria-hidden="true" />
              <span className="min-w-0 break-words">{tt(action.label)}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
