import { BookOpen, Ellipsis, FlaskConical, Hash, Lightbulb, NotebookPen } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { VerseStudyAction } from "../types";

export function VerseStudyActions({ onAction }: { onAction: (action: VerseStudyAction) => void }) {
  const items = [
    ["intro", BookOpen, tt("Intro")],
    ["explain", Lightbulb, tt("Explain")],
    ["concordance", Hash, tt("Concordance")],
    ["lab", FlaskConical, tt("Lab")],
    ["journal", NotebookPen, tt("Journal")],
    ["more", Ellipsis, tt("More")],
  ] as const;
  return (
    <span className="my-2 flex w-full flex-wrap items-stretch justify-center rounded-xl border bg-card p-1 font-sans text-xs font-semibold tracking-normal text-foreground">
      {items.map(([action, Icon, label]) => (
        <button key={action} type="button" onClick={() => onAction(action)}
          className="flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:gap-1.5 sm:text-xs">
          <Icon className="size-4 shrink-0 text-primary" aria-hidden />
          {label}
        </button>
      ))}
    </span>
  );
}
