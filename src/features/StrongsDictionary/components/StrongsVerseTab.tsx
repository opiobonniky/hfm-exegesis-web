import { useActiveBible } from "@/services/activeBible";
import { useEffect, useState } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { BIBLE_BOOKS } from "@/data/staticData";
import { getVerseExplanation } from "@/features/Bible/services/verseExplanation";
import type { VerseExplanationData } from "@/features/Bible/types";
import { displayDigits } from "@/services/numberLocale/format";
import { VerseStudySections } from "./VerseStudySections";

export function StrongsVerseTab() {
  const { lang } = useLanguage();
  const edition = useActiveBible();
  const [bookName, setBookName] = useState<string>(BIBLE_BOOKS[0]);
  const [chapterInput, setChapterInput] = useState("1");
  const [verseInput, setVerseInput] = useState("1");
  const [attempt, setAttempt] = useState(0);
  const chapter = Number(chapterInput);
  const verse = Number(verseInput);
  const valid = [chapter, verse].every(value => Number.isSafeInteger(value) && value > 0);
  const requestKey = JSON.stringify([edition, bookName, chapter, verse, lang, attempt]);
  const [result, setResult] = useState<{
    key: string;
    explanation: VerseExplanationData | null;
    failed?: boolean;
  }>();
  const current = result?.key === requestKey ? result : undefined;

  useEffect(() => {
    if (!valid) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void getVerseExplanation(bookName, chapter, verse, lang, edition).then(explanation => {
        if (active) setResult({ key: requestKey, explanation });
      }).catch(() => {
        if (active) setResult({ key: requestKey, explanation: null, failed: true });
      });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [bookName, chapter, verse, lang, edition, requestKey, valid]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr] sm:items-end">
        <label className="col-span-2 grid gap-1 text-sm sm:col-span-1">{tt("Book")}
          <Combobox value={bookName} onChange={setBookName} clearable={false} width="w-full" placeholder={tt("Select book")}
            ariaLabel={tt("Book")} options={BIBLE_BOOKS.map(book => ({ value: book, label: tt(book) }))} />
        </label>
        <label className="grid gap-1 text-sm">{tt("Chapter")}
          <Input name="chapter" value={chapterInput} onChange={event => setChapterInput(event.target.value)} type="number" min={1} />
        </label>
        <label className="grid gap-1 text-sm">{tt("Verse")}
          <Input name="verse" value={verseInput} onChange={event => setVerseInput(event.target.value)} type="number" min={1} />
        </label>
      </div>
      {valid && (
        <section className="space-y-3">
          <h2 className="prologue-section-label">{tt(bookName)} {displayDigits(`${chapter}:${verse}`, lang)} · {edition}</h2>
          {!current ? <p role="status">{tt("Loading verse explanation…")}</p> : current.failed ? (
            <div className="space-y-2">
              <p role="alert">{tt("Could not load verse explanation.")}</p>
              <Button type="button" variant="outline" onClick={() => setAttempt(value => value + 1)}>{tt("Retry")}</Button>
            </div>
          ) : current.explanation ? (
            <VerseStudySections key={requestKey} explanation={current.explanation} />
          ) : (
            <p role="status">{tt("No explanation available for this verse.")}</p>
          )}
        </section>
      )}
    </div>
  );
}
