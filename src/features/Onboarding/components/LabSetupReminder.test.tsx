import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { LabSetupReminder } from "./LabSetupReminder";
import { DEFAULT_ONBOARDING_STATE } from "../types";
import {
  LAB_SETUP_PAUSE_MS, LAB_SETUP_RESUME_MS, loadOnboardingState, saveOnboardingState,
} from "../services/onboardingService";

const account = { id: "reader", email: "reader@example.com", token: "token" };
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ userInfo: account }) }));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (value: string) => value }));

function Location() {
  return <output>{useLocation().pathname}</output>;
}

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

it("offers another pause, then automatically returns to the saved Lab step", () => {
  vi.useFakeTimers();
  saveOnboardingState({
    ...DEFAULT_ONBOARDING_STATE, email: account.email, accountStarted: true,
    currentScreen: "study", pathway: "book-by-book", labDeferredUntil: Date.now() + LAB_SETUP_PAUSE_MS,
  }, account);
  render(<MemoryRouter><Location /><LabSetupReminder /></MemoryRouter>);
  expect(screen.queryByRole("alertdialog")).toBeNull();
  act(() => vi.advanceTimersByTime(LAB_SETUP_PAUSE_MS));
  fireEvent.click(screen.getByRole("button", { name: "Give me 10 more minutes" }));
  act(() => vi.advanceTimersByTime(LAB_SETUP_PAUSE_MS - 1));
  expect(screen.queryByRole("alertdialog")).toBeNull();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(LAB_SETUP_RESUME_MS));
  expect(screen.getByText("/onboarding")).toBeInTheDocument();
  expect(loadOnboardingState(account)).toMatchObject({
    currentScreen: "study", pathway: "book-by-book", labDeferredUntil: null,
  });
});
