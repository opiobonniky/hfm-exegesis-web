import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PlansTierStrip } from "./PlansTierStrip";
const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), signedIn: true }));
vi.mock("@/services/api", () => ({ sendGetRequest: mocks.get, sendPostRequest: mocks.post }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ userInfo: mocks.signedIn ? { id: "u" } : null }) }));
vi.mock("@/hooks/useSubscription", () => ({
  useSubscription: () => ({ subscriptionTier: "free", isExpired: false, refresh: vi.fn(), isAdminUser: false }),
}));
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ tt: (s: string) => s, lang: "en" }),
}));
vi.mock("./StudyPlanMembers", () => ({ StudyPlanMembers: () => null }));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.signedIn = true;
  mocks.get.mockResolvedValue({ returnCode: 200, returnData: {
    plans: [{ id: "family", price: 2900, extraPrice: 499, includedMembers: 5, checkoutAvailable: true }],
    annualPlans: [{ id: "family", price: 29580, extraPrice: 5090, includedMembers: 5, checkoutAvailable: true }],
    maxExtraMembers: 950,
  } });
  mocks.post.mockResolvedValue({ returnCode: 409, returnMessage: "Test checkout recorded" });
});

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{JSON.stringify({
    path: location.pathname + location.search, state: location.state,
  })}</output>;
}

it("reads annual billing from navigation state on a clean My Plan URL", async () => {
  render(<MemoryRouter initialEntries={[{ pathname: "/sower", state: { billing: "year", plan: "family" } }]}>
    <PlansTierStrip /><LocationProbe />
  </MemoryRouter>);
  await waitFor(() => expect(screen.getByRole("button", { name: "Choose Family" })).toBeEnabled());
  expect(screen.getByRole("button", { name: "Annual — save 15%" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByTestId("location")).toHaveTextContent('"path":"/sower"');
  expect(screen.getByText("$295.80")).toBeInTheDocument();
  expect(screen.getByText("Save 15%")).toBeInTheDocument();
  expect(screen.getByText("Choose yearly billing and save 15% on every plan.")).toBeInTheDocument();
  expect(screen.getByText("Most popular")).toBeInTheDocument();
  expect(screen.getAllByText("Verse Explanations and Word Studies")).toHaveLength(3);
});

it("passes a guest's plan choice to login state, not query parameters", async () => {
  mocks.signedIn = false;
  render(<MemoryRouter initialEntries={["/plans"]}><PlansTierStrip /><LocationProbe /></MemoryRouter>);
  await waitFor(() => expect(screen.getByRole("button", { name: "Choose Family" })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name: "Annual — save 15%" }));
  fireEvent.click(screen.getByRole("button", { name: "Choose Family" }));
  expect(screen.getByTestId("location")).toHaveTextContent('"path":"/login?next=plans"');
  expect(screen.getByTestId("location")).toHaveTextContent('"state":{"billing":"year","plan":"family"}');
});

it("shows the full annual charge and sends the selected year and seat quantity", async () => {
  render(<MemoryRouter><PlansTierStrip /></MemoryRouter>);
  await waitFor(() => expect(screen.getByRole("button", { name: "Choose Family" })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name: "Annual — save 15%" }));
  expect(screen.getByText("$295.80")).toBeInTheDocument();
  expect(screen.getByText("Equivalent to $24.65 per month.")).toBeInTheDocument();
  expect(screen.getByText("Save $52.20 a year")).toBeInTheDocument();
  expect(screen.getByText("Additional members are $50.90 each per year.")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
  expect(screen.getByText("Annual total: $397.60")).toBeInTheDocument();
  expect(screen.getByText("Save $70.16 a year")).toBeInTheDocument();
  expect(screen.getByText("$59.88")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Choose Family" }));
  await waitFor(() => expect(mocks.post).toHaveBeenCalledWith("subscriptions", "create-checkout-session", {
    tier: "family", interval: "year", extraMembers: 2,
  }));
});

it("never enables annual checkout when the server has no verified annual mapping", async () => {
  mocks.get.mockResolvedValue({ returnCode: 200, returnData: { plans: [], annualPlans: [], maxExtraMembers: 950 } });
  render(<MemoryRouter><PlansTierStrip /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Annual — save 15%" }));
  expect(await screen.findByText("Online checkout for these plans is not available yet.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Choose Family" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Choose Individual" })).toBeDisabled();
  expect(mocks.post).not.toHaveBeenCalled();
});

it("shows a retry when the plan catalogue fails to load", async () => {
  mocks.get.mockRejectedValueOnce(new Error("offline"));
  render(<MemoryRouter><PlansTierStrip /></MemoryRouter>);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load plan prices.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Choose Family" })).toBeEnabled());
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
