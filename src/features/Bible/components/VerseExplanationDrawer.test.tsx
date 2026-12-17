import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import VerseExplanationDrawer from "./VerseExplanationDrawer";

vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ lang: "en" }),
}));

it("renders the edition and nested study sections from a generated explanation", () => {
  render(<VerseExplanationDrawer
    open onClose={() => {}} bookName="Genesis" chapter={5} verse={20} isRtl={false}
    title="Explanation" loadingLabel="Loading" closeLabel="Close" loading={false}
    explanation={{
      bibleVersion: "NKJV", generation: { method: "extractive-v2", sourceVersion: "BSB" },
      verseText: "So all the days of Jared were nine hundred and sixty-two years; and he died.",
      explanation: "The record concludes Jared’s life.",
      studyMetadata: { introduction: "Jared’s place in the genealogy.", backgroundContext: "The genealogy of Adam." },
      wordStudies: [{ surfaceText: "Mortality", alignment: "related" }],
      practicalApps: [{ applicationText: "Reflect on the value of each day." }],
      themes: [{ themeName: "Mortality" }],
    }}
  />);
  expect(screen.getByText(/NKJV · Generated study/)).toBeInTheDocument();
  expect(screen.getByText(/So all the days of Jared/)).toHaveAttribute("translate", "no");
  expect(screen.getByText("The genealogy of Adam.")).toBeInTheDocument();
  expect(screen.getByText("Reflect on the value of each day.")).toBeInTheDocument();
  expect(screen.getByText("Jared’s place in the genealogy.")).toBeInTheDocument();
  expect(screen.getByText("Related term")).toBeInTheDocument();
  expect(screen.getAllByText("Mortality")).toHaveLength(2);
});
