import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import type { MutableRefObject } from "react";
import ChapterContent from "./ChapterContent";
import type { ChapterData } from "../types";

// ── Helpers ──

const chapters: ChapterData[] = [
  {
    book: "John",
    chapter: 3,
    testament: "new",
    verses: [
      { verse: 16, text: "For God so loved the world…" },
      { verse: 17, text: "For God didn't send his Son…" },
    ],
  },
];

/** The toolbar is the only element carrying these aria-labels. */
function getToolbars(container: HTMLElement): NodeListOf<Element> {
  return container.querySelectorAll('[aria-label^="More actions for"]');
}

/** The reader hook seeds these refs with empty records, not null. */
function emptyRecordRef<T>(): MutableRefObject<Record<string, T>> {
  return { current: {} };
}

function renderChapterContent(toolbarHidden: boolean, overrides: Partial<React.ComponentProps<typeof ChapterContent>> = {}) {
  const props = {
    chapters,
    selectedVerses: [] as string[],
    highlights: {},
    favorites: new Set<string>(),
    verseNotes: {},
    onToggleVerse: () => {},
    onToggleHighlight: () => {},
    onToggleFavorite: () => {},
    onExplainVerse: () => {},
    onOpenVerseActions: () => {},
    chapterRefs: emptyRecordRef<HTMLDivElement>(),
    verseRefs: emptyRecordRef<HTMLSpanElement | null>(),
  };
  return render(<ChapterContent {...props} toolbarHidden={toolbarHidden} {...overrides} />);
}

// ── Tests ──

describe("ChapterContent verse toolbar visibility", () => {
  it("marks the Lab passage and its immediate neighbors only within its chapter", () => {
    const verses = [14, 15, 16, 17, 18, 19].map(verse => ({ verse, text: `Verse ${verse}` }));
    const { container } = renderChapterContent(true, {
      chapters: [3, 4].map(chapter => ({ ...chapters[0], chapter, verses })),
      arrival: { chapterKey: "John-3", first: 16, last: 17, labContext: true },
    });
    const numbers = (selector: string) => Array.from(container.querySelectorAll(`${selector} sup`), el => el.textContent);
    expect(numbers(".verse-active")).toEqual(["16", "17"]);
    expect(numbers(".verse-neighbor")).toEqual(["15", "18"]);
  });
  it('protects XML scripture from Google while leaving headings and controls translatable', () => {
    const { container } = renderChapterContent(true);
    const verses = container.querySelectorAll('[data-scripture-text]');
    expect(verses).toHaveLength(2);
    expect(verses[0]).toHaveAttribute('translate', 'no');
    expect(verses[0]).toHaveClass('notranslate');
    expect(verses[0].textContent).toBe(chapters[0].verses[0].text);
    expect(container.querySelector('header')?.closest('[translate="no"]')).toBeNull();
  });
  it("constrains chapter text to the reader width", () => {
    const { container } = renderChapterContent(false);
    expect(container.firstElementChild).toHaveClass("max-w-5xl");
  });

  it("keeps mobile verse numbers in the gutter and each verse selectable", () => {
    const { container, getByRole } = renderChapterContent(false);
    const verse = getByRole("button", { name: /^John 3:16\./ });
    expect(verse).toHaveClass("block", "sm:inline");
    expect(verse.querySelector("sup")).toHaveClass("absolute", "start-1", "sm:static");
    expect(verse.closest(".group")).toHaveClass("ps-8");
  });

  it("distinguishes preparation from active narration of the chapter", () => {
    const { container, rerender } = render(
      <ChapterContent
        chapters={chapters}
        selectedVerses={[]}
        highlights={{}}
        favorites={new Set<string>()}
        verseNotes={{}}
        onToggleVerse={() => {}}
        onToggleHighlight={() => {}}
        onToggleFavorite={() => {}}
        onExplainVerse={() => {}}
        chapterRefs={emptyRecordRef<HTMLDivElement>()}
        verseRefs={emptyRecordRef<HTMLSpanElement | null>()}
        audioVerseKey="John-3-16"
        audioBuffering
      />,
    );
    expect(container.querySelector('[data-audio-state="preparing"]')).toHaveClass("verse-preparing");
    expect(container.querySelector("header")).toHaveClass("bg-primary/5");
    rerender(
      <ChapterContent
        chapters={chapters}
        selectedVerses={[]}
        highlights={{}}
        favorites={new Set<string>()}
        verseNotes={{}}
        onToggleVerse={() => {}}
        onToggleHighlight={() => {}}
        onToggleFavorite={() => {}}
        onExplainVerse={() => {}}
        chapterRefs={emptyRecordRef<HTMLDivElement>()}
        verseRefs={emptyRecordRef<HTMLSpanElement | null>()}
        audioVerseKey="John-3-16"
        audioBuffering={false}
      />,
    );
    expect(container.querySelector('[data-audio-state="reading"]')).toHaveClass("verse-reading");
    expect(container.querySelectorAll(".verse-eq span")).toHaveLength(3);
  });

  it("renders a toolbar for every verse while no overlay is open", () => {
    const { container } = renderChapterContent(false);
    expect(getToolbars(container)).toHaveLength(chapters[0].verses.length);
  });

  it("renders no toolbar at all while a verse overlay is open", () => {
    const { container } = renderChapterContent(true);
    expect(getToolbars(container)).toHaveLength(0);
  });

  it("still renders the verse text while the toolbar is hidden", () => {
    const { container } = renderChapterContent(true);
    expect(container.textContent).toContain("For God so loved the world");
  });

  it("restores the toolbars when the overlay closes", () => {
    const { container, rerender } = renderChapterContent(true);
    expect(getToolbars(container)).toHaveLength(0);

    rerender(
      <ChapterContent
        chapters={chapters}
        selectedVerses={[]}
        highlights={{}}
        favorites={new Set<string>()}
        verseNotes={{}}
        onToggleVerse={() => {}}
        onToggleHighlight={() => {}}
        onToggleFavorite={() => {}}
        onExplainVerse={() => {}}
        onOpenVerseActions={() => {}}
        chapterRefs={emptyRecordRef<HTMLDivElement>()}
        verseRefs={emptyRecordRef<HTMLSpanElement | null>()}
        toolbarHidden={false}
      />,
    );
    expect(getToolbars(container)).toHaveLength(chapters[0].verses.length);
  });
});
