import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import BibleChapterSelection from "./BibleChapterSelection";
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ lang: "en" }),
}));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (s: string) => s }));
vi.mock("../hooks/useBookOverview", () => ({
  useBookOverview: () => ({ data: { prologue: {
    title: "From slavery to freedom", summary: "God rescues Israel. Next sentence.", keyTheme: "Deliverance",
  } } }),
}));
afterEach(cleanup);

it("opens a standalone overview for the displayed book without selecting a chapter", async () => {
  const select = vi.fn();
  function Destination() {
    const { state } = useLocation();
    return <p>{state.fromChapters && state.book}</p>;
  }
  render(<MemoryRouter><Routes><Route path="/" element={<BibleChapterSelection chapters={[1, 2]} currentChapter={2} isRtl={false}
    title="Exodus" subtitle="Select chapter" summaryLabel="Chapter 2" totalLabel="2 total"
    chapterLabel="Chapter" selectBookLabel="Select book" backLabel="Back"
    onBack={vi.fn()} onSelectBook={vi.fn()} onSelectChapter={select} />} />
    <Route path="/book-overview" element={<Destination />} /></Routes></MemoryRouter>);
  expect(screen.queryByRole("tab")).toBeNull();
  expect(screen.getByText("God rescues Israel.")).toBeInTheDocument();
  expect(screen.getByText("Deliverance")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("link", { name: /Read full overview/ }));
  expect(screen.getByText("Exodus")).toBeInTheDocument();
  expect(select).not.toHaveBeenCalled();
});
