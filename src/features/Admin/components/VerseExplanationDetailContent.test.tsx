import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import type { VerseExplanationDetail } from "../types";
import { VerseExplanationDetailContent } from "./VerseExplanationDetailContent";

vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ lang: "en" }),
}));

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
    ],
  };

  render(
    <MemoryRouter>
      <VerseExplanationDetailContent item={item} />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "Strong's Word Studies (3)" })).toBeInTheDocument();
  for (const id of ["H1980", "H1035", "H3899", "H5281"]) {
    expect(screen.getByText(id)).toBeInTheDocument();
  }
  expect(screen.getByText(/Hebrew: Beit Lechem/)).toBeInTheDocument();
});
