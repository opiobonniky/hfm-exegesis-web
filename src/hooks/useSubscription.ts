// ── useSubscription ──────────────────────────────────────────────────────────
// Centralized hook for subscription tier queries. Wraps AuthContext's
// subscriptionTier + accessExpiresAt with convenience helpers for feature
// gating throughout the app.
//
// Tier hierarchy: free (0) < Individual / Family / Group (1)
// Historical retired tiers are labels only; they grant no paid access.

import { useAuth } from "@/contexts/AuthContext";
import { displayDate } from "@/services/numberLocale/format";

export type SubscriptionTier = "free" | "legacy_sower" | "covenant_sower" | "individual_monthly" | "family_monthly" | "group_monthly" | "individual" | "family" | "group";

/**
 * Map a raw tier string (possibly with _monthly suffix) to a numeric level.
 *   0 = free / unknown
 *   1 = Individual / Family / Group
 */
function tierLevel(tier: string): number {
  const base = tier.replace("_monthly", "");
  switch (base) {
    case "individual":
    case "family":
    case "group":
      return 1;
    default:
      return 0;
  }
}

/**
 * Internal minimum-tier aliases for existing callers. "legacy_sower" and
 * "covenant_sower" are retained only as the historical paid-access threshold;
 * a user whose stored tier is retired still resolves to level 0 above.
 */
function requiredLevel(minTier: string): number {
  switch (minTier.replace("_monthly", "")) {
    case "legacy_sower":
    case "covenant_sower":
    case "individual":
    case "family":
    case "group":
      return 1;
    default:
      return 0;
  }
}

/** Human-readable label for a raw tier string. */
export function formatTierLabel(tier: string): string {
  switch (tier) {
    case "free":
      return "Free Reader";
    case "legacy_sower":
    case "legacy_sower_monthly":
      return "Free Reader (retired plan)";
    case "covenant_sower":
    case "covenant_sower_monthly":
      return "Free Reader (retired plan)";
    case "individual": return "Individual (annual)";
    case "family": return "Family (annual)";
    case "group": return "Group (annual)";
    case "individual_monthly": return "Individual";
    case "family_monthly": return "Family";
    case "group_monthly": return "Group";
    default:
      return tier;
  }
}

export function useSubscription() {
  const {
    subscriptionTier,
    accessExpiresAt,
    fetchSubscriptionStatus,
    userInfo,
    subscriptionLoading,
  } = useAuth();

  const raw = subscriptionTier || "free";
  const level = tierLevel(raw);
  const isAdminUser = userInfo?.userRole === 1;

  /** True if the user's tier meets or exceeds the required tier, or user is admin. */
  const hasAccess = (minTier: SubscriptionTier): boolean => {
    if (isAdminUser) return true;
    if (level < requiredLevel(minTier)) return false;
    // A paid tier is only usable while its access has not expired.
    if (accessExpiresAt && new Date(accessExpiresAt).getTime() < Date.now()) {
      return false;
    }
    return true;
  };

  /** True if the user is on a paid tier whose access has expired. */
  const isExpired =
    !isAdminUser && level > 0 && !!accessExpiresAt && new Date(accessExpiresAt).getTime() < Date.now();

  /** True if the user is on the Free Reader plan (or not logged in). Admins are never "free" for UI purposes. */
  const isFree = !isAdminUser && level === 0;

  /** True if the user is on Legacy Sower (yearly or monthly). */
  const isLegacySower = raw.startsWith("legacy_sower");

  /** True if the user is on Covenant Sower (yearly or monthly). */
  const isCovenantSower = raw.startsWith("covenant_sower");

  /** True if the user is on any paid plan (or is admin). */
  const isPayingUser = isAdminUser || level > 0;

  /** Human-readable label for the current tier. Admins get an explicit access label. */
  const tierLabel = isAdminUser ? "Admin access" : formatTierLabel(raw);

  /** Formatted expiry date string, or null if no expiry. */
  const expiresLabel = accessExpiresAt
    ? displayDate(accessExpiresAt)
    : null;

  return {
    /** Raw tier string from the backend (e.g. "free", "legacy_sower", "covenant_sower_monthly"). */
    subscriptionTier: raw,
    /** ISO expiry date string, or null. */
    accessExpiresAt,
    /** Re-fetch subscription status from the backend. */
    refresh: fetchSubscriptionStatus,

    // ── Helpers ──
    hasAccess,
    isFree,
    isLegacySower,
    isCovenantSower,
    isPayingUser,
    isAdminUser,
    isExpired,
    subscriptionLoading,
    tierLabel,
    expiresLabel,
  };
}
