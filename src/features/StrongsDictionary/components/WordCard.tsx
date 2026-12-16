import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDigits } from "@/services/numberLocale/format";
import type { ContextualStudy, StrongsWord } from "../hooks/useStrongsDictionaryPage";
import { useBrowseWordDetails } from "../hooks/useBrowseWordDetails";
import { warmPronunciation } from "../hooks/useWordPronunciation";
import { originalWordDisplay } from "../utils/originalWord";
import { WordPronunciation } from "./WordPronunciation";

export function studyHeading(study?: Pick<ContextualStudy, "displaySurfaceText" | "surfaceText" | "surfaceTextGloss" | "surfaceTextOriginal">) {
  const label = study?.displaySurfaceText || study?.surfaceText || "";
  const [, gloss = label, original] = label.match(/^(.*?)(?:\s*[—–]\s*|\s+-\s+)(.+)$/u) ?? [];
  return {
    surface: (study?.displaySurfaceText ? gloss : study?.surfaceTextGloss || gloss).split(/[/／]/u).find(part => part.trim())?.trim(),
    original: study?.surfaceTextOriginal || original,
  };
}

function wordHeadings(word: StrongsWord) {
  const study = studyHeading(word.contextualStudies?.[0]);
  const original = word.hebrewWord || study.original || "";
  const surface = study.surface && study.surface !== original ? study.surface : word.meaning;
  return { surface, original };
}

export function WordHeadings({ word }: { word: StrongsWord }) {
  const { surface, original } = wordHeadings(word);
  return <PronounceableWordHeadings surface={surface} original={original}
    transliteration={word.transliteration} language={word.contentLanguage || "en"} />;
}

export function PronounceableWordHeadings({ surface, original = "", transliteration, language }: {
  surface?: string;
  original?: string;
  transliteration?: string;
  language: string;
}) {
  const heading = originalWordDisplay(original, transliteration);
  return (
    <div className="strongs-word-row" dir="ltr">
      <div className="strongs-term">
        {surface && <><span dir="auto">{surface}</span><WordPronunciation text={surface} language={language} /></>}
      </div>
      {heading.word && (
        <div className="strongs-term strongs-original">
          <div className="strongs-original-text" translate="no">
            <span dir="auto" lang={heading.speech?.language}>{heading.word}</span>
            {heading.transliteration && <small dir="ltr">{heading.transliteration}</small>}
          </div>
          {heading.speech && <WordPronunciation text={heading.speech.text} language={heading.speech.language} />}
        </div>
      )}
    </div>
  );
}

interface WordCardProps {
  word: StrongsWord;
  isSelected: boolean;
  isFavorited: boolean;
  onSelect: (word: StrongsWord) => void;
  onToggleFavorite: (word: StrongsWord) => void;
  autoLoad?: boolean;
  warmAudio?: boolean;
}

export function WordCard({ word: preview, isSelected, isFavorited, onSelect, onToggleFavorite, autoLoad, warmAudio }: WordCardProps) {
  const card = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!autoLoad || !card.current) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, [autoLoad]);
  const detail = useBrowseWordDetails(preview, Boolean(autoLoad && visible));
  const word = detail.word ?? preview;
  const firstStudy = word.contextualStudies?.[0];
  const { surface } = wordHeadings(word);
  useEffect(() => {
    if (warmAudio && visible) void warmPronunciation(surface, word.contentLanguage || "en");
  }, [warmAudio, visible, surface, word.contentLanguage]);
  const reference = firstStudy?.reference;
  const explanation = firstStudy?.customDefinition || (word.hasDictionaryEntry === false ? "" : word.strongsDef || word.meaning);
  return (
    <article ref={card} className="prologue-note strongs-entry" data-selected={isSelected}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--prologue-muted)]">
          <b className="strongs-id" dir="ltr" translate="no">{word.strongsNumber}</b>
          <span>{tt(word.language === "hebrew" ? "Hebrew" : "Greek")}</span>
          {word.hasDictionaryEntry === false && <span>{tt("Verse study only")}</span>}
        </div>
        <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0" aria-pressed={isFavorited}
          aria-label={tt("Save word")} onClick={() => onToggleFavorite(word)}>
          <Bookmark aria-hidden="true" className={`size-4 ${isFavorited ? "fill-current text-primary" : ""}`} />
        </Button>
      </div>
      <WordHeadings word={word} />
      {explanation && <p className="strongs-explanation line-clamp-3" dir="auto">{explanation}</p>}
      <div className="strongs-entry-footer">
        {firstStudy && (
          <span>{tt("Verse word studies")}{reference && ` · ${tt(reference.bookName)} ${displayDigits(
            `${reference.chapter}${reference.verseNumber == null ? "" : `:${reference.verseNumber}${reference.verseEnd ? `–${reference.verseEnd}` : ""}`}`,
          )}`}</span>
        )}
        <button className="strongs-open" type="button" onClick={() => onSelect(word)}>
          {tt("Open word study")} <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
        </button>
      </div>
    </article>
  );
}
