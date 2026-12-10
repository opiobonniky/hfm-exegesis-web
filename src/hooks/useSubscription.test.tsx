import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSubscription } from "./useSubscription";

const auth = vi.hoisted(() => ({
  subscriptionTier: "free",
  accessExpiresAt: null as string | null,
  userInfo: { userRole: 2 } as { userRole: number },
  subscriptionLoading: false,
  fetchSubscriptionStatus: vi.fn(),
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));

describe("useSubscription retired-plan access", () => {
  beforeEach(() => {
    auth.subscriptionTier = "free";
    auth.accessExpiresAt = null;
    auth.userInfo = { userRole: 2 };
  });

  it("never grants a retired plan paid access", () => {
    auth.subscriptionTier = "covenant_sower_monthly";
    const { result } = renderHook(() => useSubscription());

    expect(result.current.isFree).toBe(true);
    expect(result.current.isPayingUser).toBe(false);
    expect(result.current.hasAccess("legacy_sower")).toBe(false);
    expect(result.current.tierLabel).toBe("Free Reader (retired plan)");
  });

  it("grants study plans access at the historical paid threshold", () => {
    auth.subscriptionTier = "family_monthly";
    const { result } = renderHook(() => useSubscription());

    expect(result.current.isPayingUser).toBe(true);
    expect(result.current.hasAccess("legacy_sower")).toBe(true);
    expect(result.current.tierLabel).toBe("Family");
  });

  it("expires study-plan access", () => {
    auth.subscriptionTier = "individual_monthly";
    auth.accessExpiresAt = new Date(Date.now() - 1000).toISOString();
    const { result } = renderHook(() => useSubscription());

    expect(result.current.isExpired).toBe(true);
    expect(result.current.hasAccess("legacy_sower")).toBe(false);
  });

  it("treats admins as having access without a personal paid plan", () => {
    auth.subscriptionTier = "free";
    auth.accessExpiresAt = null;
    auth.userInfo = { userRole: 1 };
    const { result } = renderHook(() => useSubscription());

    expect(result.current.isAdminUser).toBe(true);
    expect(result.current.isFree).toBe(false);
    expect(result.current.isPayingUser).toBe(true);
    expect(result.current.hasAccess("legacy_sower")).toBe(true);
    expect(result.current.tierLabel).toBe("Admin access");
  });
});
