import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, vi } from "vitest";
import ForceChangePassword from "./ForceChangePassword";

const logout = vi.hoisted(() => vi.fn());

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    userInfo: { id: "reader-1", token: "temporary-session", mustChangePassword: true },
    setUserInfo: vi.fn(),
    logout,
  }),
}));

describe("ForceChangePassword", () => {
  it("lets a user sign out and return to sign in", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><ForceChangePassword /></MemoryRouter>);

    const backToSignIn = screen.getByRole("button", { name: "Back to sign in" });
    await user.click(backToSignIn);

    expect(logout).toHaveBeenCalledTimes(1);
  });
});
