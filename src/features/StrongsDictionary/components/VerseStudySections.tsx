import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import type { ExplanationWordStudy, VerseExplanationData } from "@/features/Bible/types";
import { explanationReferenceLabel, parseJsonList } from "@/features/Bible/utils/readerPresentation";
import { studyStrongsText } from "@/features/DailyContent/helpers/editorContent";
import { displayDigits } from "@/services/numberLocale/format";
import { PronounceableWordHeadings, studyHeading } from "./WordCard";

function Prose({ text }: { text?: string | null }) {
  return text?.trim() ? <p dir="auto" className="whitespace-pre-wrap break-words leading-relaxed">{text}</p> : null;
}

function StudyList({ items }: { items: string[] }) {
  return items.length > 0 && (
    <ul className="list-disc space-y-2 ps-5">
      {items.map((text, index) => <li key={index}><Prose text={text} /></li>)}
    </ul>
  );
}

export function VerseStudySections({ explanation }: { explanation: VerseExplanationData }) {
  const { lang } = useLanguage();
  const metadata = explanation.studyMetadata;
  const introduction = metadata?.introduction || explanation.verseIntroduction;
  const meaning = explanation.exegesis?.explanationText || explanation.explanation;
  const application = explanation.exegesis?.applicationText || explanation.application;
  const background = [
    { label: tt("Author"), text: metadata?.backgroundAuthor || explanation.backgroundAuthor },
    { label: tt("Book"), text: metadata?.backgroundBook || explanation.backgroundBook },
    { label: tt("Context"), text: metadata?.backgroundContext || explanation.backgroundContext },
  ].filter(({ text }) => text?.trim());
  const words = parseJsonList<ExplanationWordStudy>(explanation.wordStudies).filter(Boolean).map(word => {
    const heading = studyHeading({ ...word, surfaceText: word.surfaceText || word.word || null });
    const entry = typeof word.strongs === "object" ? word.strongs : null;
    return {
      surface: heading.surface,
      original: entry?.originalWord || heading.original,
      transliteration: entry?.transliteration || undefined,
      ids: studyStrongsText({ ...word }),
      definition: word.customDefinition || word.definition,
    };
  }).filter(word => word.surface || word.original || word.transliteration || word.ids || word.definition?.trim());
  const applications = explanation.practicalApps?.flatMap(row => row.applicationText?.trim() || []) ?? [];
  const themes = explanation.themes?.flatMap(row => row.themeName?.trim() || []) ?? [];
  const practical = applications.length ? applications : parseJsonList(explanation.practicalApplications);
  const keyThemes = themes.length ? themes : parseJsonList(explanation.keyThemes);
  const references = parseJsonList(explanation.crossReferences).filter(Boolean);
  const takeaways = parseJsonList(metadata?.takeaways ?? explanation.takeaways);
  const finalThoughts = metadata?.finalThoughts || explanation.finalThoughts;
  // The API can fill the legacy Learn More field from these same sections.
  const learnMore = explanation.learnMore?.trim();
  const repeatsSection = [introduction, finalThoughts, takeaways.join(" ")].some(text =>
    text?.replace(/\s+/g, " ").trim() === learnMore);
  const more = repeatsSection ? null : learnMore;

  const sections: { id: string; title: string; content: ReactNode }[] = [
    { id: "explanation", title: tt("Verse Explanation"), content: (introduction?.trim() || meaning?.trim()) && <>
      {introduction?.trim() && <div className="space-y-1">
        <h4 className="font-semibold">{tt("Verse Introduction")}</h4>
        <Prose text={introduction} />
      </div>}
      <Prose text={meaning} />
    </> },
    { id: "background", title: tt("Background & Historical Context"), content: background.length > 0 && (
      <dl className="space-y-3">
        {background.map(({ label, text }) => <div key={label} className="space-y-1">
          <dt className="font-semibold">{label}</dt><dd><Prose text={text} /></dd>
        </div>)}
      </dl>
    ) },
    { id: "strongs", title: tt("Strong’s Concordance"), content: words.length > 0 && (
      <div className="grid gap-3">
        {words.map(({ surface, original, transliteration, ids, definition }, index) => <article key={index} className="prologue-note space-y-2">
          {ids && <b dir="ltr" translate="no" className="strongs-id">{ids}</b>}
          {surface || original || transliteration
            ? <PronounceableWordHeadings surface={surface} original={original} transliteration={transliteration} language={lang} />
            : <h4 className="font-semibold">{tt("Study note")}</h4>}
          <Prose text={definition} />
        </article>)}
      </div>
    ) },
    { id: "application", title: tt("Verse Application"), content: (application?.trim() || practical.length > 0) && <>
      <Prose text={application} />
      <StudyList items={practical} />
    </> },
    { id: "insights", title: tt("Insights & Cross References"), content: (keyThemes.length > 0 || references.length > 0) && <>
      {keyThemes.length > 0 && <div className="space-y-2">
        <h4 className="font-semibold">{tt("Key Themes")}</h4><StudyList items={keyThemes} />
      </div>}
      {references.length > 0 && <ul className="space-y-3">
        {references.map((reference, index) => <li key={index} className="space-y-1">
          {typeof reference === "string" ? <Prose text={reference} /> : <>
            <h4 className="font-semibold">{tt(reference.bookName)} {displayDigits(explanationReferenceLabel(reference), lang)}</h4>
            <Prose text={reference.referenceText} />
            <Prose text={reference.commentary} />
          </>}
        </li>)}
      </ul>}
    </> },
    { id: "takeaways", title: tt("Final Thoughts & Takeaways"), content: (finalThoughts?.trim() || takeaways.length > 0) && <>
      <Prose text={finalThoughts} />
      <StudyList items={takeaways} />
    </> },
    { id: "learn-more", title: tt("Learn More"), content: more?.trim() && <Prose text={more} /> },
  ];
  const available = sections.filter(section => section.content);

  if (!available.length) return <p>{tt("No explanation available for this verse.")}</p>;

  return (
    <Accordion type="single" collapsible defaultValue={available[0].id}>
      {available.map(({ id, title, content }) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger className="gap-3 text-start">{title}</AccordionTrigger>
          <AccordionContent><div className="space-y-3">{content}</div></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
