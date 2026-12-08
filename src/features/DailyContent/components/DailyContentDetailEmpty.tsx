/**
 * DailyContentDetailEmpty — shared empty state for detail pages when no data is found.
 */
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { DailyContentDetailEmptyProps } from "../types";

export function DailyContentDetailEmpty({
  icon: Icon,
  title,
  message,
  onBack,
  backLabel = tt("Go back"),
  onRetry,
}: DailyContentDetailEmptyProps) {
  return (
    <div className="min-h-full flex flex-col items-center justify-center bg-background gap-4 text-center px-6">
      <Icon className="w-12 h-12 text-muted-foreground/40" />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground">{message}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={onBack}>{backLabel}</Button>
        {onRetry && <Button onClick={onRetry}>{tt("Retry")}</Button>}
      </div>
    </div>
  );
}
