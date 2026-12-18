import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import AdminUsersPage from "./AdminUsersPage";

const { request } = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../services/adminApi", () => ({ adminApi: { request } }));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (text: string) => text }));

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});

afterAll(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

it("renders separate account columns and uses server pagination and tab filters", async () => {
  request.mockImplementation(async (_group, _action, query) => ({
    returnCode: 200,
    returnData: {
      users: [{
        id: String(query.page), firstName: query.page === 1 ? "Claire" : "Jordan", email: "reader@example.com",
        status: true, userRole: 2, emailVerified: true, subscriptionTier: "family_monthly", createdOn: "2026-12-10T12:00:00Z",
      }],
      totalCount: query.role === 1 ? 7 : 29,
      totalPages: Math.ceil((query.role === 1 ? 7 : 29) / query.pageSize),
      counts: { all: 29, active: 20, admins: 7 },
    },
  }));
  render(<MemoryRouter><AdminUsersPage /></MemoryRouter>);
  expect(await screen.findByRole("button", { name: "View details: Claire" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Email verification" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Subscription" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("checkbox", { name: "Select all users on this page" }));
  expect(screen.getByRole("checkbox", { name: "Select Claire" })).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(await screen.findByRole("button", { name: "View details: Jordan" })).toBeInTheDocument();
  expect(screen.getByRole("checkbox", { name: "Select Jordan" })).not.toBeChecked();
  expect(request).toHaveBeenLastCalledWith("admin", "get-users-by-admin", expect.objectContaining({ page: 2, pageSize: 10 }));
  fireEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
  fireEvent.click(screen.getByRole("option", { name: "15" }));
  expect(await screen.findByRole("button", { name: "View details: Claire" })).toBeInTheDocument();
  expect(request).toHaveBeenLastCalledWith("admin", "get-users-by-admin", expect.objectContaining({ page: 1, pageSize: 15 }));
  fireEvent.click(screen.getByRole("combobox", { name: "Filter by role" }));
  fireEvent.change(screen.getByPlaceholderText("Search roles…"), { target: { value: "Admin" } });
  fireEvent.click(screen.getByRole("option", { name: "Role: Admin" }));
  expect(await screen.findByRole("button", { name: "View details: Claire" })).toBeInTheDocument();
  expect(request).toHaveBeenLastCalledWith("admin", "get-users-by-admin", expect.objectContaining({ page: 1, role: 1 }));
  fireEvent.click(screen.getByRole("button", { name: "Administrators 7" }));
  expect(await screen.findByRole("button", { name: "View details: Claire" })).toBeInTheDocument();
  expect(request).toHaveBeenLastCalledWith("admin", "get-users-by-admin", expect.objectContaining({ page: 1, role: 1 }));
}, 15_000);
