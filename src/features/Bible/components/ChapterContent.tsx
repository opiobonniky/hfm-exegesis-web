"use client";

import { Fragment, useEffect, useRef } from "react";
import { reportChapterView } from "@/services/onlineBible";
import { cn } from "@/lib/utils";
import { StickyNote } from "lucide-react";
import VerseToolbar from "./VerseToolbar";
import { VerseStudyActions } from "./VerseStudyActions";
import type { ChapterData, ReaderHighlight, BibleReaderBodyProps } from "../types";
import type { ChapterHeading } from "@/services/bibleApi";
import { getVerseHighlightStyle } from "../constants";
import { tt } from '@/components/languages/hardcodedTranslate';
import { displayDigits } from '@/services/numberLocale/format';

interface ChapterContentProps {
  arrival?: BibleReaderBodyProps["arrival"];
  onStudyAction?: BibleReaderBodyProps["onStudyAction"];
  chapters: ChapterData[];
  /** Section headings keyed by "Book-Chapter" (from useBibleReader). */
  headingsByChapter?: Record<string, ChapterHeading[]>;
  /** Verse currently being read aloud, or null when audio is off. */
  audioVerseKey?: string | null;
  audioBuffering?: boolean;
  selectedVerses: string[];
  highlights: Record<string, ReaderHighlight>;
  favorites: Set<string>;
  verseNotes: Record<string, string>;
  /**
   * Hides the floating verse toolbar. Set while a verse overlay (action sheet,
   * explanation drawer, note/highlight dialog) is open, so the toolbar never
   * renders on top of the panel that is already acting on the same verse.
   */
  toolbarHidden?: boolean;
  onToggleVerse: (key: string) => void;
  onToggleHighlight: (
    book: string,
    chapter: number,
    verse: number,
    colorId: number,
  ) => void;
  onToggleFavorite: (book: string, chapter: number, verse: number) => void;
  onExplainVerse: (book: string, chapter: number, verse: number) => void;
  onOpenVerseActions?: (book: string, chapter: number, verse: number) => void;
  chapterRefs: React.MutableRefObject<Record<string, HTMLDivElement>>;
  verseRefs: React.MutableRefObject<Record<string, HTMLSpanElement | null>>;
}

export default function ChapterContent({
  arrival,
  onStudyAction,
  chapters,
  headingsByChapter = {},
  audioVerseKey = null,
  audioBuffering = false,
  selectedVerses,
  highlights,
  favorites,
  verseNotes,
  toolbarHidden = false,
  onToggleVerse,
  onToggleHighlight,
  onToggleFavorite,
  onExplainVerse,
  onOpenVerseActions,
  chapterRefs,
  verseRefs,
}: ChapterContentProps) {
  const reported = useRef(new WeakSet<ChapterData>());
  useEffect(() => {
    for (const chapter of chapters) {
      if (chapter.fumsToken && !reported.current.has(chapter)) {
        reported.current.add(chapter);
        reportChapterView(chapter.fumsToken);
      }
    }
  }, [chapters]);
  const digits = (value: string | number) => displayDigits(value);
  const selectedVerseSet = new Set(selectedVerses);

  /**
   * Verses between section headings stay inline (paragraph style), while a
   * heading breaks the flow onto its own centered line — mirroring how the
   * mobile app's VerseList renders them. The heading rides on the section it
   * introduces (including headings that land on verse 1).
   */
  const splitByHeadings = (
    verses: { verse: number; text: string }[],
    headings: ChapterHeading[],
  ): Array<{ heading?: string; verses: { verse: number; text: string }[] }> => {
    if (!headings.length) return [{ verses }];
    const headingByVerse = new Map(headings.map((h) => [h.verse, h.heading]));
    const sections: Array<{
      heading?: string;
      verses: { verse: number; text: string }[];
    }> = [{ verses: [] }];
    for (const verse of verses) {
      const heading = headingByVerse.get(verse.verse);
      const current = sections[sections.length - 1];
      if (heading && (current.verses.length > 0 || current.heading)) {
        sections.push({ heading, verses: [verse] });
      } else {
        if (heading) current.heading = heading;
        current.verses.push(verse);
      }
    }
    return sections;
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 pb-12 sm:space-y-20 sm:pb-16">
      {chapters.map((ch) => {
        const chapterKey = `${ch.book}-${ch.chapter}`;
        const range = arrival?.chapterKey === chapterKey ? arrival : null;
        const isReadingChapter = audioVerseKey?.startsWith(`${chapterKey}-`);
        return (
          <div
            key={chapterKey}
            ref={(el) => {
              if (el) chapterRefs.current[chapterKey] = el;
            }}
            role="region"
            aria-labelledby={`${chapterKey}-title`}
          >
            <header className={cn("mb-5 py-2 text-center sm:mb-7", isReadingChapter && "rounded-xl bg-primary/5")}>
              <p className="mb-2 flex items-center justify-center gap-3 text-[clamp(11px,0.5em,15px)] font-semibold uppercase tracking-[0.2em] text-[#3F5E70] dark:text-slate-200 before:h-px before:w-12 before:bg-primary/30 after:h-px after:w-12 after:bg-primary/30">
                {tt("Chapter")}
              </p>
              <h2
                id={`${chapterKey}-title`}
                className="text-balance text-[clamp(30px,1.55em,44px)] font-bold leading-[1.2] tracking-tight text-foreground [overflow-wrap:anywhere] sm:text-[clamp(36px,1.65em,60px)] lg:text-[1.4em]"
              >
                {ch.book}{"\u00a0"}<span className="text-primary">{digits(ch.chapter)}</span>
              </h2>
            </header>
            <div className="font-serif leading-[1.8] tracking-[0.012em] text-foreground/90 sm:leading-[2.15]">
              {(() => {
                const headings = headingsByChapter[chapterKey] || [];
                const sections = splitByHeadings(ch.verses, headings);

                return sections.map((section, sectionIndex) => (
                  <Fragment key={`${chapterKey}-section-${sectionIndex}`}>
                    {section.heading && (
                      <h3 className="mx-auto mb-[0.55em] mt-[1.4em] max-w-[34ch] text-balance text-center text-[clamp(21px,1.05em,36px)] font-semibold leading-[1.35] tracking-normal text-primary [overflow-wrap:anywhere] first:mt-0 sm:text-[clamp(24px,1.1em,50px)] lg:text-[1.15em]">
                        {section.heading}
                      </h3>
                    )}
                    <div>
                      {section.verses.map((verse) => {
                        const key = `${chapterKey}-${verse.verse}`;
                        const isSelected = selectedVerseSet.has(key);
                        const highlight = highlights[key];
                        const isFavorited = favorites.has(key);
                        const note = verseNotes[key];
                        const hc = getVerseHighlightStyle(highlight?.colorId);
                        const isNowReading = audioVerseKey === key;
                        const active = isSelected || isNowReading || (range && verse.verse >= range.first && verse.verse <= range.last);
                        const neighbor = !active && range?.labContext && (verse.verse === range.first - 1 || verse.verse === range.last + 1);
                        const showActions = isSelected && selectedVerses.length === 1 && onStudyAction;
                        return (
                          <span
                            key={verse.verse}
                            data-audio-state={isNowReading ? (audioBuffering ? "preparing" : "reading") : undefined}
                            className={cn(
                              "group relative mb-5 block min-w-0 ps-8 whitespace-normal sm:mb-0 sm:inline sm:ps-0",
                              isNowReading && (audioBuffering ? "verse-preparing" : "verse-reading"),
                            )}
                          >
                            <span
                              ref={(el) => {
                                verseRefs.current[key] = el;
                              }}
                              onClick={() => onToggleVerse(key)}
                              onDoubleClick={() =>
                                (onOpenVerseActions ?? onExplainVerse)(
                                  ch.book,
                                  ch.chapter,
                                  verse.verse,
                                )
                              }
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" ||
                                  event.key === " "
                                ) {
                                  event.preventDefault();
                                  onToggleVerse(key);
                                }
                              }}
                              role="button"
                              tabIndex={0}
                              aria-pressed={isSelected}
                              aria-current={isNowReading || range?.first === verse.verse ? "location" : undefined}
                              aria-label={`${ch.book} ${digits(ch.chapter)}:${digits(verse.verse)}. ${verse.text}`}
                              style={active || neighbor ? undefined : hc ?? undefined}
                              data-highlight={highlight ? "true" : undefined}
                              className={cn(
                                "-mx-0.5 block cursor-pointer scroll-mt-28 whitespace-normal px-0.5 align-baseline transition-colors duration-200 sm:inline sm:scroll-mt-20",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                                active ? "verse-active" : neighbor ? "verse-neighbor" : "rounded-sm hover:bg-primary/8",
                                hc && !active && !neighbor && "verse-highlight-fade",
                              )}
                            >
                              <sup
                                className={cn(
                                  "absolute start-1 top-[0.55em] select-none font-sans text-[0.65em] font-bold leading-none text-[#3F5E70] dark:text-slate-200 transition-colors hover:text-primary sm:static sm:pe-0.5 sm:text-[0.58em]",
                                  isSelected && "text-primary",
                                  isNowReading && "text-primary",
                                )}
                              >
                                {digits(verse.verse)}
                                {isNowReading && !audioBuffering && (
                                  <span className="verse-eq" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                  </span>
                                )}
                              </sup>
                              <span className="hidden sm:inline">{"\u00a0"}</span>
                              <span className="notranslate" translate="no" lang={ch.language} dir="auto" data-scripture-text="true">
                                {verse.text}
                              </span>
                            </span>
                            {!toolbarHidden && showActions ? (
                              <VerseStudyActions onAction={action => onStudyAction(action, ch.book, ch.chapter, verse.verse)} />
                            ) : !toolbarHidden && selectedVerses.length === 0 && (
                              <span
                                className={cn(
                                  "pointer-events-none hidden -translate-y-1 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 sm:absolute sm:-top-11 sm:start-0 sm:inline",
                                  "z-[70]",
                                  isSelected &&
                                    "max-sm:relative max-sm:mt-2 max-sm:block max-sm:translate-y-0 max-sm:opacity-100",
                                )}
                              >
                                <span className="pointer-events-auto block">
                                  <VerseToolbar
                                    verseKey={key}
                                    book={ch.book}
                                    chapter={ch.chapter}
                                    verse={verse.verse}
                                    isFavorited={isFavorited}
                                    currentHighlight={highlight?.colorId}
                                    onHighlight={onToggleHighlight}
                                    onFavorite={onToggleFavorite}
                                    onExplain={() =>
                                      onExplainVerse(
                                        ch.book,
                                        ch.chapter,
                                        verse.verse,
                                      )
                                    }
                                    onMore={() =>
                                      (onOpenVerseActions ?? onExplainVerse)(
                                        ch.book,
                                        ch.chapter,
                                        verse.verse,
                                      )
                                    }
                                  />
                                </span>
                              </span>
                            )}
                            {note && (
                              <span className="verse-note-in ms-6 mt-2 flex items-start gap-2 rounded-lg border border-border/50 bg-muted/40 px-3 py-2 font-sans text-xs not-italic leading-relaxed text-muted-foreground">
                                <StickyNote
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70"
                                  aria-hidden="true"
                                />
                                <span>{note}</span>
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </Fragment>
                ));
              })()}
              {ch.copyright && (
                <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
                  {ch.copyright} <a className="underline" href="https://api.bible" target="_blank" rel="noreferrer">API.Bible</a>
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
