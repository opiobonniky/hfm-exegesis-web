import { fireEvent, render, screen } from "@testing-library/react";
import { sendPostRequest } from "@/services/api";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import type { VerseExplanationDetail } from "../types";
import { VerseExplanationDetailContent } from "./VerseExplanationDetailContent";

vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ lang: "en" }),
}));
vi.mock("@/services/api", () => ({ sendPostRequest: vi.fn() }));

it("previews NKJV and restores the original without changing the editable source", async () => {
  const item: VerseExplanationDetail = {
    id: 23, bookName: "Genesis", chapter: 1, verseNumber: 1, bibleVersion: "BSB",
    exegesis: { explanationText: "Stored study", applicationText: "" }, studyMetadata: null,
    practicalApps: [], wordStudies: [], crossReferences: [], themes: [],
  };
  vi.mocked(sendPostRequest).mockResolvedValueOnce({
    success: true, returnCode: 200, returnMessage: "OK",
    returnData: { ...item, bibleVersion: "NKJV", exegesis: { explanationText: "Generated study" } },
  });
  render(<MemoryRouter><VerseExplanationDetailContent item={item} /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Preview NKJV" }));
  expect(await screen.findByText("Generated study")).toBeInTheDocument();
  expect(screen.queryByText("Stored study")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Show original" }));
  expect(screen.getByText("Stored study")).toBeInTheDocument();
  expect(sendPostRequest).toHaveBeenCalledTimes(1);
});

it("displays stored Strong's IDs without requiring dictionary entries", () => {
  const item: VerseExplanationDetail = {
    id: 5492,
    bookName: "Ruth",
    chapter: 1,
    verseNumber: 19,
    bibleVersion: "Berean",
    exegesis: null,
    studyMetadata: null,
    practicalApps: [],
    crossReferences: [],
    themes: [],
    wordStudies: [
      { surfaceText: "Went - Halak", strongsId: "H1980", strongsIds: ["H1980", "h1980"], strongs: null, customDefinition: "To walk.", sortOrder: 0 },
      { surfaceText: "Bethlehem - Beit Lechem", strongsId: null, strongsIds: ["H1035", "H3899"], strongs: null, customDefinition: "House of bread.", sortOrder: 1 },
      { surfaceText: "Naomi - Naomi", strongsId: "H5281", strongs: null, customDefinition: "Pleasant.", sortOrder: 2 },
      { surfaceText: "Concealed / Covered / Hidden — Kasah ", strongsId: "H3680", strongs: null, customDefinition: "Kasah means to cover.", sortOrder: 3 },
      { surfaceText: "Earth – Erets", strongsId: "H776", strongs: null, customDefinition: "Hebrew: Erets\nLand or ground.", sortOrder: 4 },
      { surfaceText: "Well-being -- Welfare", strongsId: null, strongs: null, customDefinition: "A state of flourishing.", sortOrder: 5 },
      { surfaceText: "Fear-Inspiring — Reverent - Yare", strongsId: "H3372", strongs: null, customDefinition: "To stand in awe.", sortOrder: 6 },
      ...["House -Bayit", "House - Bayit", "House- Bayit", "House-Bayit", "House–Bayit", "House—Bayit"].map((surfaceText, index) => ({
        surfaceText, strongsId: "H1004", strongs: null, customDefinition: "A dwelling.", sortOrder: index + 7,
      })),
    ],
  };

  render(
    <MemoryRouter>
      <VerseExplanationDetailContent item={item} />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "Strong's Word Studies (13)" })).toBeInTheDocument();
  for (const id of ["H1980", "H1035", "H3899", "H5281"]) {
    expect(screen.getByText(id)).toBeInTheDocument();
  }
  expect(screen.getByText(/Hebrew: Beit Lechem/)).toBeInTheDocument();
  expect(screen.getByText("Concealed -- Covered -- Hidden")).toBeInTheDocument();
  expect(screen.getByText(/Hebrew: Kasah Kasah means to cover\./)).toBeInTheDocument();
  expect(screen.getByText("Earth")).toBeInTheDocument();
  expect(screen.getByText("Hebrew: Erets Land or ground.")).toBeInTheDocument();
  expect(screen.getByText("Well-being -- Welfare")).toBeInTheDocument();
  expect(screen.getByText("Fear-Inspiring — Reverent")).toBeInTheDocument();
  expect(screen.getByText(/Hebrew: Yare/)).toBeInTheDocument();
  expect(screen.getAllByText("House")).toHaveLength(6);
  expect(screen.getAllByText("Hebrew: Bayit A dwelling.")).toHaveLength(6);
});
