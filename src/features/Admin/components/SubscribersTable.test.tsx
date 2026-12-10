import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SubscribersTable } from "./SubscribersTable";
import type { SubscribedUser } from "../types";

const subscriber = (overrides: Partial<SubscribedUser>): SubscribedUser => ({
  id: 1,
  firstName: "Alice",
  lastName: "Active",
  email: "alice@example.com",
  subscriptionTier: "individual_monthly",
  accessExpiresAt: null,
  isSuspended: false,
  isExpired: false,
  source: "db",
  outOfSync: false,
  ...overrides,
});

const users = [
  subscriber({}),
  subscriber({ id: 2, firstName: "Bob", lastName: "Blocked", email: "bob@example.com", isSuspended: true }),
  subscriber({ id: 3, firstName: "Carol", lastName: "Drift", email: "carol@example.com", subscriptionTier: "free", outOfSync: true }),
];

const renderTable = (overrides = {}) => {
  const props = {
    subscribers: users,
    loading: false,
    syncing: false,
    onRefresh: vi.fn(),
    onSyncStripe: vi.fn(),
    onSuspend: vi.fn(),
    onManage: vi.fn(),
    onRefund: vi.fn(),
    onHistory: vi.fn(),
    ...overrides,
  };
  render(<SubscribersTable {...props} />);
  return props;
};

describe("SubscribersTable", () => {
  it("searches subscribers by name or email", () => {
    renderTable();
    fireEvent.change(screen.getByLabelText("Search subscribers by name or email"), {
      target: { value: "bob@example.com" },
    });

    expect(screen.getByText("Bob Blocked")).toBeInTheDocument();
    expect(screen.queryByText("Alice Active")).not.toBeInTheDocument();
    expect(screen.queryByText("Carol Drift")).not.toBeInTheDocument();
  });

  it("filters by subscription status and out-of-sync state", () => {
    renderTable();

    fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "suspended" } });
    expect(screen.getByText("Bob Blocked")).toBeInTheDocument();
    expect(screen.queryByText("Alice Active")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "out_of_sync" } });
    expect(screen.getByText("Carol Drift")).toBeInTheDocument();
    expect(screen.queryByText("Bob Blocked")).not.toBeInTheDocument();
  });

  it("keeps reload and Stripe sync as separate actions", () => {
    const props = renderTable();

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(props.onRefresh).toHaveBeenCalledTimes(1);
    expect(props.onSyncStripe).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Sync Stripe" }));
    expect(props.onSyncStripe).toHaveBeenCalledTimes(1);
  });
});
