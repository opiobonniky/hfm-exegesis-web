import { CalendarDays } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDigits } from "@/services/numberLocale/format";
import { fmtDate, parseList } from "../helpers/contentDetailHelpers";
import { nonEmptyReferences, parseReferences, parseTakeaways, referenceLabel } from "../helpers/editorContent";
import { usePassagePreview } from "../hooks/usePassagePreview";
import type { DailyVerseItem } from "../types";
import { ListBlock, TextBlock, WordStudiesBlock } from "./ContentDetailBlocks";

export function DailyVerseStudy({ verse, reference }: { verse: DailyVerseItem; reference: string }) {
  const preview = usePassagePreview(verse.bookName, verse.chapter, verse.verseNumber, verse.verseEnd, verse.bibleVersion || "BSB");
  const verseText = preview.text || verse.verseText;
  const takeaways = parseTakeaways(verse.takeaways).filter(item => item.trim());
  const references = nonEmptyReferences(parseReferences(verse.crossReferences));
  const dates = [
    { label: tt("Publish Date"), value: verse.displayDate },
    { label: tt("Created"), value: verse.createdOn },
    { label: tt("Updated"), value: verse.updatedOn },
  ].flatMap(({ label, value }) => typeof value === "string" && value ? [{ label, date: fmtDate(value) }] : []);

  return (
    <article className="prologue-page-shell space-y-5">
      <header className="prologue-hero">
        <div className="prologue-heading-meta">
          <span>{tt("Daily Verse")} / {verse.bookName}</span>
          {verse.bibleVersion && <span>{verse.bibleVersion}</span>}
          <span className={verse.isPublished ? "prologue-status" : "prologue-status prologue-status-draft"}>
            <span aria-hidden="true" />
            {verse.isPublished ? tt("Published") : tt("Draft")}
          </span>
        </div>
        <h1>{reference}</h1>
        {verseText && (
          <div className="prologue-scriptures border-s-2 border-primary/30 ps-4">
            <blockquote className="notranslate" translate="no">{verseText}</blockquote>
          </div>
        )}
      </header>

      {takeaways.length > 0 && (
        <section className="prologue-note">
          <div className="prologue-note-heading"><h2>{tt("Takeaways")}</h2></div>
          <ol className="prologue-numbered-list">
            {takeaways.map((item, index) => (
              <li key={index}>
                <span aria-hidden="true" className="prologue-list-number">{displayDigits(index + 1)}</span>
                <p className="prologue-prose min-w-0">{item}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-label={tt("Daily verse study notes")}>
        <div className="prologue-section-label">
          <h2>{tt("Study Notes")}</h2>
          <span>{reference}</span>
        </div>
        <div className="prologue-paper break-words [&_li]:leading-7 [&_p]:leading-7">
          <TextBlock label={tt("Verse Introduction")} value={verse.verseIntroduction} />
          <TextBlock label={tt("Explanation")} value={verse.explanation} />
          <TextBlock label={tt("Application")} value={verse.application} />
          <ListBlock label={tt("Practical Applications")} items={parseList(verse.practicalApplications)} />
          <ListBlock label={tt("Key Themes")} items={parseList(verse.keyThemes)} />
          <TextBlock label={tt("Author")} value={verse.backgroundAuthor} />
          <TextBlock label={tt("Book")} value={verse.backgroundBook} />
          <TextBlock label={tt("Context")} value={verse.backgroundContext} />
          <WordStudiesBlock value={verse.wordStudies} />
          {references.length > 0 && (
            <div className="space-y-3 border-b border-border/30 py-3 last:border-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{tt("Cross References")}</h3>
              <ul className="space-y-3">
                {references.map((reference, index) => (
                  <li key={index} className="prologue-note space-y-2 text-sm">
                    {!!(reference.bookName && reference.chapter && reference.verseNumber) && <p className="font-semibold">{referenceLabel(reference)}</p>}
                    {reference.referenceText && <blockquote className="whitespace-pre-line border-s-2 border-primary/40 ps-3 italic">{reference.referenceText}</blockquote>}
                    {reference.commentary && <p className="whitespace-pre-line text-muted-foreground">{reference.commentary}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <TextBlock label={tt("Final Thoughts")} value={verse.finalThoughts} />
          <TextBlock label={tt("Learn More")} value={verse.learnMore} />
        </div>
      </section>

      {dates.length > 0 && (
        <section className="prologue-note">
          <div className="prologue-note-heading">
            <span className="prologue-note-icon"><CalendarDays aria-hidden="true" /></span>
            <h2>{tt("Publishing Details")}</h2>
          </div>
          <dl className="divide-y divide-[var(--prologue-line)] text-sm">
            {dates.map(({ label, date }) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-3 py-2 last:pb-0">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{date}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </article>
  );
}
