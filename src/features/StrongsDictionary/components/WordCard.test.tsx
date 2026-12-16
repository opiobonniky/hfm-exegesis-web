import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PronounceableWordHeadings } from "./WordCard";

const { play } = vi.hoisted(() => ({ play: vi.fn() }));
vi.mock("../hooks/useWordPronunciation", () => ({
  useWordPronunciation: () => ({ state: "idle", play }),
}));

describe("word heading pronunciation", () => {
  it("reads a transliteration when the original script is unavailable", () => {
    render(<PronounceableWordHeadings surface="Earth" original="adamah" language="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Listen: adamah" }));
    expect(play).toHaveBeenLastCalledWith("adamah", "en");
  });

  it("shows Hebrew script and romanization separately and reads only the script", () => {
    render(<PronounceableWordHeadings surface="Stone" original="Hebrew: eben (אֶבֶן)" language="en" />);
    expect(screen.getByText("eben")).toBeVisible();
    expect(screen.getByText("אֶבֶן")).toBeVisible();
    expect(screen.queryByText(/Hebrew:/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Listen: אֶבֶן" }));
    expect(play).toHaveBeenLastCalledWith("אֶבֶן", "he");
  });
});
