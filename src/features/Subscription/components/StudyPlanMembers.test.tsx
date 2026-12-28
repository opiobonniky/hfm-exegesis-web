import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendPostRequest } from "@/services/api";
import { StudyPlanMembers } from "./StudyPlanMembers";
import type { StudyPlanCatalogue } from "../types";
const owner = vi.hoisted(() => ({ tier: "family_monthly" }));

vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ tt: (value: string) => value, lang: "en" }),
}));

vi.mock("@/hooks/useSubscription", () => ({
  useSubscription: () => ({
    subscriptionTier: owner.tier,
    refresh: vi.fn().mockResolvedValue(undefined),
    isExpired: false,
    accessExpiresAt: null,
  }),
  formatTierLabel: (tier: string) => tier,
}));

vi.mock("@/services/api", () => ({ sendPostRequest: vi.fn() }));

const catalogue: StudyPlanCatalogue = {
  plans: [
    { id: "individual", price: 1000, includedMembers: 1, checkoutAvailable: true },
    { id: "family", price: 2900, includedMembers: 5, extraPrice: 499, checkoutAvailable: true },
    { id: "group", price: 5900, includedMembers: 50, extraPrice: 299, checkoutAvailable: true },
  ],
  maxExtraMembers: 950,
};

const members = Array.from({ length: 6 }, (_, index) => ({
  id: `seat-${index}`,
  email: `member${index}@example.com`,
  acceptedAt: index === 5 ? null : "2026-01-01T00:00:00.000Z",
  withinLimit: true,
}));

const mockedSend = vi.mocked(sendPostRequest);

beforeEach(() => {
  owner.tier = "family_monthly";
  mockedSend.mockReset();
  mockedSend.mockResolvedValue({
    returnCode: 200,
    returnData: { limit: 7, members, membership: null, invitations: [] },
  } as never);
});

describe("StudyPlanMembers", () => {
  it("keeps billing available after grace expires without offering seat purchases", async () => {
    owner.tier = "free";
    mockedSend.mockResolvedValue({ returnCode: 200, returnData: {
      limit: 0, members: [], membership: null, invitations: [], renewalGraceUntil: "2020-01-01T00:00:00Z",
    } } as never);
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Access paused.");
    expect(screen.getByRole("button", { name: "Manage billing" })).toBeEnabled();
    expect(screen.queryByText("Additional seats")).toBeNull();
  });
  it("prices and confirms an annual owner's seats using the annual period", async () => {
    owner.tier = "family";
    render(<StudyPlanMembers invitationId={null} catalogue={{
      ...catalogue, annualPlans: [
        { id: "family", price: 29580, extraPrice: 5090, includedMembers: 5, interval: "year", checkoutAvailable: true },
      ],
    }} />);
    expect(await screen.findByText("Annual total")).toBeInTheDocument();
    expect(screen.getByText("Annual total").parentElement).toHaveTextContent("$397.60");
    expect(screen.queryByText("Monthly total")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add a seat" }));
    expect(screen.getByText("Adds $50.90 per year.")).toBeInTheDocument();
    expect(screen.getByText("Save $79.14 a year")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Review seat change" }));
    const dialog = within(screen.getByRole("alertdialog", { name: "Add additional seats" }));
    expect(dialog.getByText("Current annual total")).toBeInTheDocument();
    expect(dialog.getByText("New annual total")).toBeInTheDocument();
    expect(dialog.getByText("Save $79.14 a year")).toBeInTheDocument();
    expect(dialog.getByText("$448.50")).toBeInTheDocument();
    expect(mockedSend).not.toHaveBeenCalledWith("subscriptions", "members/quantity", expect.anything());
  });
  it("recovers from a failed members request without leaving the plan stuck loading", async () => {
    mockedSend.mockResolvedValueOnce({ returnCode: 503, returnMessage: "Service unavailable", success: false });
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load your plan");
    expect(screen.queryByText("Loading your plan…")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Monthly total")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the seat total, monthly price, and reserved seats", async () => {
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);

    await waitFor(() => expect(screen.getByText("Monthly total")).toBeInTheDocument());
    expect(screen.getByText("Monthly total").parentElement).toHaveTextContent("$38.98");
    expect(screen.getByText("Seats used").parentElement).toHaveTextContent("7 / 7");
    expect(screen.getByText("All seats are reserved. Add a seat above to invite more members.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Invite member" })).toBeDisabled();
  });

  it("prices a new seat before confirming the change", async () => {
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);

    await waitFor(() => expect(screen.getByText("Additional seats")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Add a seat" }));

    expect(screen.getAllByText("$43.97").length).toBeGreaterThan(0);
    expect(screen.getByText("Adds $4.99 per month.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Review seat change" }));
    const dialog = within(screen.getByRole("alertdialog", { name: "Add additional seats" }));
    expect(dialog.getByText("Additional seats: 2 → 3")).toBeInTheDocument();
    expect(dialog.getByText("$43.97")).toBeInTheDocument();
    expect(dialog.getByText(/charged immediately/)).toBeInTheDocument();
    expect(mockedSend).not.toHaveBeenCalledWith("subscriptions", "members/quantity", expect.anything());
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(mockedSend).not.toHaveBeenCalledWith("subscriptions", "members/quantity", expect.anything());

    fireEvent.click(screen.getByRole("button", { name: "Review seat change" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm and add seats" }));
    expect(mockedSend).toHaveBeenCalledWith("subscriptions", "members/quantity", { extraMembers: 3 });
    expect(await screen.findByText("Seats updated")).toBeInTheDocument();
  });

  it("explains the billing credit before an unused seat is removed", async () => {
    mockedSend.mockResolvedValue({
      returnCode: 200, success: true,
      returnData: { limit: 7, members: members.slice(0, 4), membership: null, invitations: [] },
    });
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);

    await waitFor(() => expect(screen.getByRole("button", { name: "Remove a seat" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Remove a seat" }));
    fireEvent.click(screen.getByRole("button", { name: "Review seat change" }));

    const dialog = within(screen.getByRole("alertdialog", { name: "Remove additional seats" }));
    expect(dialog.getByText("$33.99")).toBeInTheDocument();
    expect(dialog.getByText(/credit for unused time to future billing/)).toBeInTheDocument();
    expect(mockedSend).not.toHaveBeenCalledWith("subscriptions", "members/quantity", expect.anything());
  });

  it("shows backend guidance when the invited email has no account yet", async () => {
    mockedSend.mockImplementation(async (_controller, request) => {
      if (request === "members") {
        return { returnCode: 200, returnData: { limit: 8, members, membership: null, invitations: [] } } as never;
      }
      return {
        returnCode: 200,
        returnMessage: "Invitation sent. They will need to create an account with this email.",
        returnData: { id: "new-seat", accepted: false, account: "none" },
      } as never;
    });
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);

    await waitFor(() => expect(screen.getByRole("button", { name: "Invite member" })).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Member email"), { target: { value: "new@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Invite member" }));

    expect(await screen.findByText(/create an account with this email/)).toBeInTheDocument();
    expect(screen.queryByDisplayValue(/\/sower\/invite\?invite=new-seat/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Copy invitation link" }));
    expect(await screen.findByDisplayValue(/\/sower\/invite\?invite=new-seat/)).toBeInTheDocument();
  });

  it("does not cancel a pending invitation until the custom dialog is confirmed", async () => {
    render(<StudyPlanMembers invitationId={null} catalogue={catalogue} />);
    fireEvent.click(await screen.findByRole("button", { name: "Cancel invitation" }));
    let dialog = within(screen.getByRole("alertdialog", { name: "Cancel this invitation?" }));
    expect(mockedSend).not.toHaveBeenCalledWith("subscriptions", "members/change", expect.anything());
    fireEvent.click(dialog.getByRole("button", { name: "Go back" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel invitation" }));
    dialog = within(screen.getByRole("alertdialog"));
    fireEvent.click(dialog.getByRole("button", { name: "Cancel invitation" }));
    expect(mockedSend).toHaveBeenCalledWith("subscriptions", "members/change", { action: "remove", id: "seat-5" });
    await screen.findByText("Plan updated");
  });

  it("shows the expiration and disables acceptance until the recipient's paid plan ends", async () => {
    mockedSend.mockResolvedValue({
      returnCode: 200,
      returnData: {
        limit: 0, members: [], membership: null, personalPlanBlocksAcceptance: true,
        invitations: [{ id: "pending", ownerName: "Plan Owner", expiresAt: "2030-12-17T14:00:00Z" }],
      },
    } as never);
    render(<StudyPlanMembers invitationId="pending" catalogue={catalogue} />);

    expect(await screen.findByText(/current paid plan ends/)).toBeInTheDocument();
    expect(screen.getByText(/Expires.*2030/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept invitation" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Manage billing" })).toBeEnabled();
  });
});
