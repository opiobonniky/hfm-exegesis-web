import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { useBibleEditions } from "@/hooks/useBibleEditions";
import { PassageFields, type PassageSelection } from "@/features/DailyContent/components/PassageFields";
import { usePassagePreview } from "@/features/DailyContent/hooks/usePassagePreview";
import { canonicalBook, validPassage } from "@/features/DailyContent/helpers/editorContent";
import type { LabStudyPassage } from "../types/labStudies";
import { loadLabPassageChapter } from "../services/labPassageChapters";
import { LabStudyPassageText } from "./LabStudyPassageText";

interface Props {
  initialPassage?: LabStudyPassage | null;
  sessionNumber: number;
  fixedBook?: string;
  versesOnly?: boolean;
  assignedChapters?: { book: string; chapter: number }[];
  onSelect: (passage: LabStudyPassage) => void;
}

function toPassage(selection: PassageSelection, rangeMode: boolean): LabStudyPassage | null {
  const { bookName, chapter, verseNumber, verseEnd } = selection;
  if ((rangeMode && !verseEnd) || !validPassage(bookName, chapter, verseNumber, verseEnd)) return null;
  return {
    bookName,
    chapter: Number(chapter),
    verseStart: Number(verseNumber),
    verseEnd: Number(verseEnd || verseNumber),
    reference: `${bookName} ${chapter}:${verseNumber}${verseEnd ? `–${verseEnd}` : ""}`,
  };
}

export function LabStudyPassagePicker({
  initialPassage, sessionNumber, fixedBook, versesOnly = false, assignedChapters, onSelect,
}: Props) {
  const { lang } = useLanguage();
  const editions = useBibleEditions(lang, { initialVersion: "BSB", preserveVersion: true });
  const books = fixedBook ? [fixedBook] : assignedChapters && [...new Set(assignedChapters.map(({ book }) => canonicalBook(book)))];
  const [selection, setSelection] = useState<PassageSelection>(() => {
    const savedBook = canonicalBook(initialPassage?.bookName ?? "");
    const useSaved = initialPassage && (!books || books.includes(savedBook))
      && (!assignedChapters || assignedChapters.some(({ book, chapter }) =>
        canonicalBook(book) === savedBook && chapter === initialPassage.chapter));
    return {
      bookName: useSaved ? savedBook : books?.length === 1 ? books[0] : "",
      chapter: useSaved ? String(initialPassage.chapter) : "",
      verseNumber: useSaved ? String(initialPassage.verseStart) : "",
      verseEnd: useSaved && initialPassage.verseEnd > initialPassage.verseStart ? String(initialPassage.verseEnd) : "",
    };
  });
  const [rangeMode, setRangeMode] = useState(Boolean(selection.verseEnd));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const chapters = assignedChapters
    ?.filter(({ book }) => canonicalBook(book) === selection.bookName)
    .map(({ chapter }) => chapter);
  const preview = usePassagePreview(selection.bookName, selection.chapter,
    rangeMode && !selection.verseEnd ? "" : selection.verseNumber, selection.verseEnd, editions.version, loadLabPassageChapter);
  const passage = toPassage(selection, rangeMode);

  function select(next: PassageSelection, range = false) {
    setSelection(next);
    setRangeMode(range);
    const selected = toPassage(next, range);
    if (selected) onSelect(selected);
  }

  return (
    <section className="rounded-xl border border-primary/30 bg-background p-4">
      <div className="mb-4">
        <h4 ref={heading} tabIndex={-1} className="font-semibold">{tt("Session")} {sessionNumber} · {tt("Choose a Lab passage")}</h4>
        <p className="mt-1 text-sm text-muted-foreground">
          {tt("A complete selection updates the session automatically.")}
        </p>
      </div>
      <div className="space-y-4">
        <label className="block space-y-2 text-sm font-medium">
          <span>{tt("Bible version")}</span>
          <Combobox
            ariaLabel={tt("Bible version")}
            options={editions.options}
            value={editions.version}
            onChange={editions.setVersion}
            placeholder={editions.selectedLabel || tt("Select a Bible version")}
            width="w-full"
          />
          {editions.error && <p role="alert" className="text-xs text-destructive">
            {tt(editions.error)} <Button type="button" variant="link" className="h-auto p-0" onClick={editions.retry}>{tt("Retry")}</Button>
          </p>}
        </label>
        <PassageFields value={selection} onChange={select} books={books} chapters={chapters} lockChapter={versesOnly}
          verseNumbers={preview.verseNumbers} loading={preview.loading} requireRangeEnd />
        <p role="status" className="text-sm text-muted-foreground">
          {passage ? `${tt("Selected")}: ${passage.reference}` : initialPassage
            ? tt("Complete the selection to replace the current passage.")
            : tt("Choose a book, chapter, and verse to add this session.")}
        </p>
        <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
          <h4 className="text-sm font-semibold">{tt("Selected passage text")}</h4>
          <LabStudyPassageText key={`${editions.version}:${passage?.reference}`} preview={preview}
            placeholder={tt("Select a book, chapter, and verse to preview the passage.")} />
        </div>
      </div>
    </section>
  );
}
