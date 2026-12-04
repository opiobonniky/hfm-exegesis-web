import { BookMarked, BookOpen, BookText, Flag, Sun, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { tt } from "@/components/languages/hardcodedTranslate";
import { ADMIN_QUICK_ACTIONS } from "../constants";

const icons = { BookMarked, BookOpen, BookText, Flag, Sun, Users };

export function AdminDashboardQuickActions() {
  return (
    <section className="flex flex-col gap-2 rounded-xl border bg-card p-2.5 lg:flex-row lg:items-center">
      <div className="flex shrink-0 items-center gap-2">
        <Zap className="h-4 w-4 text-primary" aria-hidden="true" />
        <div>
          <h2 className="font-sans text-sm font-semibold leading-tight">{tt("Quick Actions")}</h2>
        </div>
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {ADMIN_QUICK_ACTIONS.map(action => {
          const Icon = icons[action.icon];
          return (
            <Link
              key={action.path}
              to={action.path}
              className="flex min-h-11 items-center justify-center gap-1 rounded-md border bg-background px-1.5 py-1 text-center text-xs font-medium leading-tight hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {tt(action.label)}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
