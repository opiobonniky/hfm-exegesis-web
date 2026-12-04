import { BookOpen, CalendarDays, ChevronRight, CreditCard, LayoutGrid, Lightbulb, ScrollText } from "lucide-react";
import { Link } from "react-router-dom";
import { ADMIN_TOOLS } from "../constants";
import { tt } from "@/components/languages/hardcodedTranslate";

const icons = { BookOpen, CalendarDays, CreditCard, Lightbulb, ScrollText };

export function AdminDashboardTools() {
  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <LayoutGrid className="h-5 w-5 text-primary" aria-hidden="true" />
        <div>
          <h2 className="font-sans text-base font-extrabold leading-tight">{tt("Management Tools")}</h2>
          <p className="text-xs text-muted-foreground lg:hidden xl:block">{tt("Jump into any admin area")}</p>
        </div>
      </div>
      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_TOOLS.map(tool => {
          const Icon = icons[tool.icon as keyof typeof icons];
          return (
            <Link key={tool.path} to={tool.path} className="flex min-h-12 items-center gap-2 bg-card px-3 py-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-sm font-bold leading-tight">{tt(tool.title)}</h3>
                <p className="text-xs leading-tight text-muted-foreground">{tt(tool.description)}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
