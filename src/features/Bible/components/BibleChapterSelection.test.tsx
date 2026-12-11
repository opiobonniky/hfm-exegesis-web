import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import BibleChapterSelection from "./BibleChapterSelection";
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ lang: "en" }),
}));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (s: string) => s }));
vi.mock("./ChapterPickerOverview", () => ({
  default: ({ book }: { book: string }) => <p>Optional overview: {book}</p>,
}));
afterEach(cleanup);

it("defaults to chapters, loads overview only on request and returns without selecting a chapter", async () => {
  const select = vi.fn();
  render(<BibleChapterSelection chapters={[1, 2]} currentChapter={2} isRtl={false}
    title="Exodus" subtitle="Select chapter" summaryLabel="Chapter 2" totalLabel="2 total"
    chapterLabel="Chapter" selectBookLabel="Select book" backLabel="Back"
    onBack={vi.fn()} onSelectBook={vi.fn()} onSelectChapter={select} />);
  expect(screen.getByRole("tab", { name: "Chapters" })).toHaveAttribute("aria-selected", "true");
  expect(screen.queryByText("Optional overview: Exodus")).toBeNull();
  await userEvent.click(screen.getByRole("tab", { name: "Book Overview" }));
  expect(await screen.findByText("Optional overview: Exodus")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Choose a chapter" }));
  expect(screen.getByRole("tab", { name: "Chapters" })).toHaveAttribute("aria-selected", "true");
  expect(select).not.toHaveBeenCalled();
});
