import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import DailyVerseDetail from "./DailyVerseDetail";

const request = vi.hoisted(() => vi.fn());
vi.mock("@/features/Admin/services/adminApi", () => ({ adminApi: { request } }));
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ isRtl: false }),
}));
vi.mock("@/components/Routes/routes", () => ({ routes: {
  adminDailyVerses: { path: "/admin/daily-verses" },
  addDailyVerse: { path: "/add-daily-verse" },
} }));
vi.mock("../hooks/usePassagePreview", () => ({ usePassagePreview: () => ({ text: "" }) }));

const record = {
  id: 85, bookName: "Psalms", chapter: 150, verseNumber: 6, isPublished: true,
  bibleVersion: "BSB", verseText: "Let everything that has breath praise the Lord.",
  displayDate: "2026-12-08T12:00:00.000Z",
  explanation: "A saved explanation",
  wordStudies: '[{"surfaceText":"Praise","strongsId":"H1984","customDefinition":"To praise"}]',
  crossReferences: '[{"bookName":"Psalms","chapter":148,"verseNumber":5,"referenceText":"Let them praise.","commentary":"Praise is for everyone."}]',
  takeaways: '["A saved takeaway","Another takeaway"]',
};
const result = { returnCode: 200, returnData: { content: [record] } };
const detailEntry = { pathname: "/daily-verse-detail", state: { verseId: 85 } };

function renderDetail(entry: string | (typeof detailEntry & { search?: string })) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/daily-verse-detail" element={<DailyVerseDetail />} />
        <Route path="/admin/daily-verses" element={<h1>Daily Verses</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

it.each([
  detailEntry,
  { ...detailEntry, search: "?id=88" },
])("loads fresh detail using only the ID in router state (%j)", async entry => {
  request.mockReset().mockResolvedValue(result);
  renderDetail(entry);
  expect(await screen.findByText("A saved takeaway")).toBeInTheDocument();
  expect(request).toHaveBeenCalledWith("admin", "get-all-daily-verses", { id: 85, size: 1 }, { includeLanguage: false });
});

it("shows the verse, publishing facts and structured study notes", async () => {
  request.mockReset().mockResolvedValue(result);
  renderDetail(detailEntry);
  expect(await screen.findByRole("heading", { name: "Psalms 150:6" })).toBeInTheDocument();
  expect(screen.getByText(record.verseText, { selector: "blockquote" })).toBeInTheDocument();
  expect(screen.getByText("Publish Date", { selector: "dt" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Daily verse study notes" })).toHaveTextContent(record.explanation);
  expect(screen.getByText("H1984")).toBeInTheDocument();
  expect(screen.getByText("Let them praise.", { selector: "blockquote" })).toBeInTheDocument();
  expect(screen.getByText("Praise is for everyone.")).toBeInTheDocument();
});

it.each([
  "/daily-verse-detail",
  "/daily-verse-detail?id=85",
  `/daily-verse-detail?verse=${encodeURIComponent(JSON.stringify(record))}`,
])("returns to the list from an entry without router state (%s)", entry => {
  request.mockReset();
  renderDetail(entry);
  expect(screen.getByRole("heading", { name: "Verse not found" })).toBeInTheDocument();
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Go back" }));
  expect(screen.getByRole("heading", { name: "Daily Verses" })).toBeInTheDocument();
});

it("can retry a failed detail request", async () => {
  request.mockReset().mockRejectedValueOnce(new Error("Network error")).mockResolvedValueOnce(result);
  renderDetail(detailEntry);
  fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
  expect(await screen.findByText("A saved takeaway")).toBeInTheDocument();
});
