import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import { ReaderJourney } from "./ReaderJourney";
import type { OnboardingPageModel } from "../hooks/useOnboarding";
import { DEFAULT_ONBOARDING_STATE } from "../types";
import { loadOnboardingState } from "../services/onboardingService";
import { lastPassage } from "@/features/Bible/utils/openLastPassage";

const mocks = vi.hoisted(() => ({
  account: { id: "reader", firstName: "Grace", token: "abc", email: "reader@example.test" },
  post: vi.fn(), permission: vi.fn(),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ userInfo: mocks.account }) }));
vi.mock("@/components/languages/languageProvider", () => ({ useLanguage: () => ({ isRtl: false }) }));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (text: string) => text }));
vi.mock("@/services/api", () => ({ sendPostRequest: mocks.post }));
vi.mock("@/services/pushService", () => ({ enableWebPush: mocks.permission }));
vi.mock("@/services/bibleApi", () => ({ bibleApi: {
  getTranslations: async () => [{ id: "Berean", name: "Berean" }],
  getVerses: async () => ({ verses: [1, 2, 3, 4, 5].map(verseNumber => ({ verseNumber })) }),
} }));

const model = { data: { state: { ...DEFAULT_ONBOARDING_STATE, currentScreen: "method", email: mocks.account.email } },
  actions: { deferLabSetup: vi.fn() } } as unknown as OnboardingPageModel;
function Location() {
  const location = useLocation();
  return <output>{JSON.stringify(location.state)}</output>;
}
function renderJourney() {
  return render(<MemoryRouter><ReaderJourney model={model} /><Location /></MemoryRouter>);
}
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

it("resumes an independent reader's selection and opens the Bible without requesting permission", async () => {
  mocks.post.mockResolvedValue({ returnCode: 200, returnData: { userId: "reader", path: "read" } });
  const view = renderJourney();
  expect(screen.getByRole("heading")).toHaveTextContent("Grace");
  fireEvent.click(screen.getByText("Choose My Starting Point"));
  fireEvent.click(screen.getByText("Read on my own"));
  await waitFor(() => expect(screen.getByText("Skip to Bible")).toBeEnabled());
  fireEvent.change(screen.getByLabelText("Starting verse"), { target: { value: "3" } });
  view.unmount();
  renderJourney();
  await waitFor(() => expect(screen.getByLabelText("Starting verse")).toHaveValue("3"));
  fireEvent.click(screen.getByText("Skip to Bible"));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent('"verse":3'));
  expect(mocks.permission).not.toHaveBeenCalled();
  expect(lastPassage("reader")).toEqual({ book: "John", chapter: 1, verse: 3 });
  expect(lastPassage("another-reader")).toBeUndefined();
  expect(loadOnboardingState(mocks.account)).toMatchObject({ completed: true, firstSessionId: null });
});

it("retries a failed catalog request without treating it as a subscription denial", async () => {
  mocks.post.mockResolvedValueOnce({ returnCode: 503 }).mockResolvedValueOnce({ returnCode: 200, returnData: { plans: [
    { planId: "JOHN-21", title: "John", totalDays: 21, userStartDate: "2025-01-01T00:00:00.000Z" },
  ] } });
  renderJourney();
  fireEvent.click(screen.getByText("Choose My Starting Point"));
  fireEvent.click(screen.getByText("Follow a reading plan"));
  await screen.findByRole("alert");
  expect(screen.queryByText("View subscriptions")).toBeNull();
  fireEvent.click(screen.getByText("Try again"));
  fireEvent.click(await screen.findByText("John"));
  fireEvent.click(screen.getByText("Choose This Plan"));
  expect(screen.getByText(/Start date:/)).toHaveTextContent("2025");
  expect(screen.queryByLabelText("Start date")).toBeNull();
});

it("reconciles a conflicting submission with the verified account's existing receipt", async () => {
  mocks.post.mockResolvedValueOnce({ returnCode: 409 }).mockResolvedValueOnce({
    returnCode: 200, returnData: { userId: "reader", firstSessionId: "already-started" },
  });
  renderJourney();
  fireEvent.click(screen.getByText("Choose My Starting Point"));
  fireEvent.click(screen.getByText("Read on my own"));
  await waitFor(() => expect(screen.getByText("Skip to Bible")).toBeEnabled());
  fireEvent.click(screen.getByText("Skip to Bible"));
  await waitFor(() => expect(loadOnboardingState(mocks.account).firstSessionId).toBe("already-started"));
  expect(lastPassage("reader")).toBeUndefined();
});

it("opens the actual unfinished plan day after choosing the rhythm", async () => {
  mocks.post.mockResolvedValueOnce({ returnCode: 200, returnData: { plans: [
    { planId: "JOHN-21", title: "The Gospel of John", totalDays: 21 },
  ] } }).mockResolvedValueOnce({ returnCode: 200, returnData: {
    userId: "reader", path: "plan", assignment: { planId: "JOHN-21", day: 4 },
  } });
  renderJourney();
  fireEvent.click(screen.getByText("Choose My Starting Point"));
  fireEvent.click(screen.getByText("Follow a reading plan"));
  fireEvent.click(await screen.findByText("The Gospel of John"));
  fireEvent.click(screen.getByText("Choose This Plan"));
  fireEvent.click(screen.getByText("Sun"));
  fireEvent.change(screen.getByLabelText("Readings per day"), { target: { value: "2" } });
  fireEvent.click(screen.getByText("Set My Reminders"));
  fireEvent.click(screen.getByText("Continue Without Notifications"));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent('"day":4'));
  expect(mocks.post).toHaveBeenLastCalledWith("reading-plans", "start", expect.objectContaining({
    setup: expect.objectContaining({ readingsPerDay: 2, days: [1,2,3,4,5,6], reminder: null }),
  }), { authorizationToken: "abc" });
});

it("keeps the three-day Lab limit and allows continuing after permission denial", async () => {
  mocks.permission.mockResolvedValue({ enabled: false, reason: "Denied" });
  mocks.post.mockResolvedValue({ returnCode: 200, returnData: { id: "session", userId: "reader" } });
  renderJourney();
  fireEvent.click(screen.getByText("Choose My Starting Point"));
  fireEvent.click(screen.getByText("Enter the Exegesis Lab"));
  await waitFor(() => expect(screen.getByText("Use This Passage")).toBeEnabled());
  fireEvent.click(screen.getByText("Use This Passage"));
  fireEvent.click(screen.getByText("Set My Reminders"));
  expect(screen.getByText("Tue")).toBeDisabled();
  expect(mocks.permission).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Enable Notifications & Continue"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Denied");
  expect(mocks.post).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Continue Without Notifications"));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent('"sessionId":"session"'));
  expect(mocks.permission).toHaveBeenCalledTimes(1);
});
