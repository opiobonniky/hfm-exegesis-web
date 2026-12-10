import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import GoogleCallback from "./GoogleCallback";

const state = vi.hoisted(() => ({ loading: true }));
vi.mock("../hooks/useLoginPage", () => ({
  useLoginPage: () => ({ data: { isGoogleLoading: state.loading, isRtl: false } }),
}));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (s: string) => s }));
afterEach(cleanup);

it("shows only a processing screen while finishing sign-in, not the login form", () => {
  state.loading = true;
  render(<MemoryRouter><GoogleCallback /></MemoryRouter>);
  expect(screen.getByRole("status")).toHaveTextContent("Completing Google sign-in");
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
});

it("offers a recovery link if sign-in fails without automatically returning to Login", () => {
  state.loading = false;
  render(<MemoryRouter><GoogleCallback /></MemoryRouter>);
  expect(screen.getByRole("link", { name: "Return to sign in" })).toHaveAttribute("href", "/login");
  expect(screen.queryByRole("textbox")).toBeNull();
});
