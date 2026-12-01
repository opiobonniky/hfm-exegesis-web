import { useId, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BOOK_NAMES, MAX_CHAPTERS } from "@/features/Lab/constants";
import { getVersesForChapter } from "@/utilities/bibleUtils";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Combobox } from "@/components/ui/combobox";
import type { StudyPassage } from "../types";

interface Props {
  initialPassage?: StudyPassage | null;
  onConfirm: (passage: StudyPassage & { reference: string }) => void;
  onCancel: () => void;
  heading?: string;
  cancelLabel?: string;
}

const numberValue = (value: string) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
};

export function CustomPassagePicker({
  initialPassage, onConfirm, onCancel, heading = "Choose your own passage", cancelLabel = "Back to study list",
}: Props) {
  const bookLabelId = useId();
  const [bookName, setBookName] = useState(initialPassage?.bookName ?? "John");
  const [chapter, setChapter] = useState(String(initialPassage?.chapter ?? 1));
  const [verseStart, setVerseStart] = useState(String(initialPassage?.verseStart ?? 1));
  const [verseEnd, setVerseEnd] = useState(String(initialPassage?.verseEnd ?? 1));
  const [error, setError] = useState("");
  const maxChapter = MAX_CHAPTERS[bookName] || 1;
  const chapterNumber = numberValue(chapter);
  const startNumber = numberValue(verseStart);
  const endNumber = numberValue(verseEnd);
  const verses = useMemo(
    () => getVersesForChapter(bookName, chapterNumber),
    [bookName, chapterNumber],
  );
  const maxVerse = Math.max(0, ...Object.keys(verses).map(Number));
  const bookOptions = useMemo(() => BOOK_NAMES.map((name, index) => ({
    value: name,
    label: tt(name),
    group: tt(index < 39 ? "Old Testament" : "New Testament"),
  })), []);

  const reference = useMemo(() => {
    if (!chapterNumber || !startNumber || !endNumber) return "";
    return `${bookName} ${chapterNumber}:${startNumber}${
      endNumber === startNumber ? "" : `–${endNumber}`
    }`;
  }, [bookName, chapterNumber, endNumber, startNumber]);

  return (
    <section className="border-y border-border py-4">
      <div className="mb-4">
        <h3 className="font-semibold">{tt(heading)}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {tt("For a single verse, leave the starting verse selected.")}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="block space-y-2 text-sm font-medium">
          <span id={bookLabelId}>{tt("Book")}</span>
          <Combobox
            ariaLabel={tt("Book")}
            options={bookOptions}
            value={bookName}
            placeholder={tt("Select a book…")}
            searchPlaceholder={tt("Search books…")}
            width="w-full"
            onChange={(value) => {
              if (!value) return;
              setBookName(value);
              setChapter("1");
              setVerseStart("1");
              setVerseEnd("1");
              setError("");
            }}
          />
        </div>
        <label className="block text-sm font-medium">
          {tt("Chapter")}
          <input
            type="number"
            min={1}
            max={maxChapter}
            placeholder={tt("e.g. 1")}
            value={chapter}
            onChange={(event) => setChapter(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border bg-card px-3"
          />
        </label>
        <label className="block text-sm font-medium">
          {tt("Starting verse")}
          <input
            type="number"
            min={1}
            max={maxVerse || undefined}
            placeholder={tt("e.g. 1")}
            value={verseStart}
            onChange={(event) => setVerseStart(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border bg-card px-3"
          />
        </label>
        <label className="block text-sm font-medium">
          {tt("Ending verse")}
          <input
            type="number"
            min={1}
            max={maxVerse || undefined}
            placeholder={tt("e.g. 5")}
            value={verseEnd}
            onChange={(event) => setVerseEnd(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border bg-card px-3"
          />
        </label>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {reference ? `${tt("Selected")}: ${reference}` : tt("Enter a valid passage")}
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            if (!chapterNumber || chapterNumber > maxChapter) {
              setError(tt("Choose a valid chapter"));
              return;
            }
            if (
              !startNumber || !endNumber || endNumber < startNumber ||
              (maxVerse > 0 && (!(startNumber in verses) || !(endNumber in verses)))
            ) {
              setError(tt("Choose a valid verse range"));
              return;
            }
            onConfirm({
              bookName,
              chapter: chapterNumber,
              verseStart: startNumber,
              verseEnd: endNumber,
              reference,
            });
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          {tt("Use this passage")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-xl px-4 text-sm font-medium text-muted-foreground hover:bg-muted"
        >
          {tt(cancelLabel)}
        </button>
      </div>
    </section>
  );
}
