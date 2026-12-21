import { BookMarked, ChevronRight, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { tt } from "@/components/languages/hardcodedTranslate";

const tools = [
  { label: "Strong's Dictionary", description: "Explore Hebrew and Greek words", icon: Search, href: routes.strongsDictionary.path },
  { label: "Study Bible", description: "Explore Scripture and study notes", icon: BookMarked, href: routes.dictionary.path },
];

export function LabHomeTools() {
  return <section className="mx-auto w-full max-w-2xl px-4 py-5 sm:px-6">
    <h2 className="mb-3 text-base font-bold text-foreground">{tt("Study Tools")}</h2>
    <div className="grid gap-2">
      {tools.map(({ label, description, icon: Icon, href }) =>
        <Link key={href} to={href} className="flex min-h-16 items-center gap-3 rounded-xl border border-border bg-card p-3 text-foreground transition-colors hover:bg-muted">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{tt(label)}</span><span className="block text-xs text-muted-foreground">{tt(description)}</span></span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
        </Link>,
      )}
    </div>
  </section>;
}
