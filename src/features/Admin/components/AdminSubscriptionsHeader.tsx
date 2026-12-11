import { CreditCard } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";

export function AdminSubscriptionsHeader() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <CreditCard className="size-5" aria-hidden="true" />
      </div>
      <div>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{tt("Manage subscriptions")}</h2>
        <p className="text-sm text-muted-foreground">{tt("Find subscribers, manage access, and review plan pricing.")}</p>
      </div>
    </div>
  );
}
