import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import NotFound from "./NotFound";

vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({
    isRtl: false,
    t: {
      error: { notFound: "404", pageNotFound: "Page Not Found" },
      common: { goHome: "Go Home" },
    },
  }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("NotFound", () => {
  it("sends Go Home to the site root instead of the mobile deep link", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={["/missing"]}>
        <Routes>
          <Route path="/" element={<div>Site home</div>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MemoryRouter>,
    );
    const home = screen.getByRole("link", { name: "Go Home" });
    expect(home).toHaveAttribute("href", "/");
    fireEvent.click(home);
    expect(screen.getByText("Site home")).toBeInTheDocument();
  });
});
