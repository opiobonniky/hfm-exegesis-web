import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { tt } from "@/components/languages/hardcodedTranslate";
import { usePassagePreview } from "@/features/DailyContent/hooks/usePassagePreview";
import { loadLabPassageChapter } from "../services/labPassageChapters";
import type { LabStudyPassage } from "../types/labStudies";

export function LabStudyPassageText({ preview, placeholder }: {
  preview: ReturnType<typeof usePassagePreview>;
  placeholder?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const textId = useId();

  if (preview.loading) return (
    <>
      <p role="status" className="sr-only">{tt("Loading passage text…")}</p>
      <div aria-hidden="true" className="space-y-2 py-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </>
  );

  if (preview.error) return (
    <p role="alert" className="text-sm text-destructive">
      {tt(preview.error)} <Button type="button" variant="link" className="h-auto p-0" onClick={preview.retry}>{tt("Retry")}</Button>
    </p>
  );

  const firstVerses = preview.text.split("\n", 3).join("\n");
  const excerpt = firstVerses.length > 420 ? firstVerses.slice(0, 420).replace(/\s+\S*$/, "") : firstVerses;
  const isLong = excerpt.length < preview.text.length;

  return (
    <>
      <p id={textId} className="whitespace-pre-wrap break-words font-serif text-sm leading-7">
        {isLong && !expanded ? `${excerpt}…` : preview.text || placeholder}
      </p>
      {isLong && <Button type="button" variant="link" className="h-auto p-0" aria-expanded={expanded}
        aria-controls={textId} onClick={() => setExpanded(value => !value)}>
        {tt(expanded ? "Show less" : "Show full passage")}
      </Button>}
    </>
  );
}

export function LabStudySessionText({ session }: { session: LabStudyPassage }) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (visible || !container.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setVisible(true);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [visible]);

  const preview = usePassagePreview(visible ? session.bookName : "", session.chapter,
    session.verseStart, session.verseEnd, "BSB", loadLabPassageChapter);

  return (
    <div ref={container} className="min-h-12 space-y-2 border-t pt-2">
      <p className="text-xs font-medium text-muted-foreground">{tt("Passage text")} · BSB</p>
      {visible && <LabStudyPassageText preview={preview} />}
    </div>
  );
}
