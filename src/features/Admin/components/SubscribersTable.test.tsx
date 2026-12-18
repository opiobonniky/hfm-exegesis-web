import { render, screen, fireEvent } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SubscribersTable } from "./SubscribersTable";
import type { SubscribedUser } from "../types";

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});
afterAll(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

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
    onRefresh: vi.fn(),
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

    fireEvent.click(screen.getByRole("combobox", { name: "Filter by status" }));
    fireEvent.click(screen.getByRole("option", { name: "Suspended" }));
    expect(screen.getByText("Bob Blocked")).toBeInTheDocument();
    expect(screen.queryByText("Alice Active")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("combobox", { name: "Filter by status" }));
    fireEvent.click(screen.getByRole("option", { name: "Out of sync" }));
    expect(screen.getByText("Carol Drift")).toBeInTheDocument();
    expect(screen.queryByText("Bob Blocked")).not.toBeInTheDocument();
  });

  it("refreshes subscribers without a separate Stripe action or a source column", () => {
    const props = renderTable();

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(props.onRefresh).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Sync Stripe" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Source" })).not.toBeInTheDocument();
  });
});
