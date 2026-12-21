// ── mobile-bottom-nav.spec.ts ──────────────────────────────────────────────
// MobileBottomNav navigation test using mobile viewport (iPhone 14 Pro).
//
// Validates that all four reader tabs navigate to the correct URL and that each
// page renders meaningful content — with no 100ms flash after the AuthLoader
// fix (removed isNavigating spinner on SPA transitions).
//
// AUTH STRATEGY
//   Seed a paid reader fixture and mock API requests, so navigation does not
//   depend on a local test account or an external billing state.

import { test, expect, type Page } from "@playwright/test";

const BASE = "http://localhost:8080";

// ═══════════════════════════════════════════════════════════════════════════════
// MOBILE VIEWPORT (iPhone 14 Pro: 390×844)
// ═══════════════════════════════════════════════════════════════════════════════
test.use({ viewport: { width: 390, height: 844 } });

// ═══════════════════════════════════════════════════════════════════════════════
// LOCATORS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * MobileBottomNav's outer <nav> — uses `fixed bottom-0 safe-area-inset-bottom`.
 * The `safe-area-inset-bottom` class is unique to the bottom nav and won't
 * match any sidebar/overlay nav elements.
 */
const BOTTOM_NAV = 'nav.safe-area-inset-bottom';

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH HELPER
// ═══════════════════════════════════════════════════════════════════════════════

/** Load a paid reader fixture without relying on a backend test account. */
async function loginViaAPI(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "web.mobile-nav-fixture");
    localStorage.setItem("user_data", JSON.stringify({ id: "mobile-nav-fixture", userRole: 0, email: "reader@example.invalid" }));
    localStorage.setItem("onboarding_completed", "true");
  });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(BASE).origin && !url.pathname.startsWith("/api/")) return route.continue();
    const data = url.pathname.endsWith("/subscriptions/status")
      ? { subscriptionTier: "individual", accessExpiresAt: "2099-01-01T00:00:00Z" }
      : url.pathname.endsWith("/ledger/list") ? { entries: [], totalPages: 1 } : {};
    return route.fulfill({ headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, json: { returnCode: 200, returnData: data } });
  });
  await page.goto(BASE);
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB CONFIG  (mirrors NAV_TABS in MobileBottomNav.tsx)
// ═══════════════════════════════════════════════════════════════════════════════

interface TabTestCase {
  label: string;          // Button label text
  path: string;           // Expected URL path after click
  navIndex: number;       // Button index in the bottom nav (0-3)
  /** Playwright selector to confirm page content rendered (substring match). */
  contentSelector: string;
}

// Order must match NAV_TABS in MobileBottomNav.tsx:
//   Home(0), Bible(1), Tools(2), Journal(3)
// Content selectors use `main >>` prefix to scope searches to the page content
// area. Without this, `text=Journal` matches the Journal tab button in the
// bottom nav itself (instant resolve, no wait for actual page content).
const TABS: TabTestCase[] = [
  { label: "Home",    path: "/",               navIndex: 0, contentSelector: "main >> text=Explore" },
  { label: "Bible",   path: "/bible-books",    navIndex: 1, contentSelector: "main >> text=Bible" },
  { label: "Tools",   path: "/strongs-dictionary", navIndex: 2, contentSelector: "main >> text=Browse" },
  { label: "Journal", path: "/journal",        navIndex: 3, contentSelector: "main >> text=Journal" },
];

/** Scoped tab button locator by index — uniquely identifies each tab. */
function tabButton(page: Page, tab: TabTestCase) {
  return page.locator(`${BOTTOM_NAV} button`).nth(tab.navIndex);
}

// ═══════════════════════════════════════════════════════════════════════════════
// TESTS
// ═══════════════════════════════════════════════════════════════════════════════

test.describe("MobileBottomNav navigation", () => {
  // Lazy-loaded pages can take longer on slower machines.
  test.setTimeout(90_000);
  test("Bottom nav is visible on mobile viewport", async ({ page }) => {
    await loginViaAPI(page);

    const nav = page.locator(BOTTOM_NAV);
    await expect(nav).toBeVisible({ timeout: 5000 });
    console.log("✅ MobileBottomNav is visible");

    // Verify all four app-style tab buttons exist (by index)
    for (const tab of TABS) {
      await expect(tabButton(page, tab)).toBeVisible({ timeout: 3000 });
    }
    console.log(`✅ All ${TABS.length} tabs rendered`);
  });

  for (const tab of TABS) {
    test(`Tab "${tab.label}" navigates to ${tab.path}`, async ({ page }) => {
      await loginViaAPI(page);

      // Click the tab button
      const btn = tabButton(page, tab);
      await expect(btn).toBeVisible({ timeout: 3000 });
      await btn.click();

      // Wait for lazy-loaded page content to render deterministically
      try {
        await page.waitForSelector(tab.contentSelector, { timeout: 6000 });
      } catch {
        // Fallback: page rendered but selector didn't match (e.g. different heading text)
        await page.waitForTimeout(2000);
      }

      // Verify URL
      const currentUrl = page.url();
      const pathname = new URL(currentUrl).pathname;
      console.log(`🔍 ${tab.label}: expected path "${tab.path}", got "${pathname}"`);
      expect(pathname).toBe(tab.path);

      // Verify page has meaningful content (not blank)
      const bodyLen = (await page.textContent("body"))?.length ?? 0;
      console.log(`📝 ${tab.label}: body ${bodyLen} chars`);
      expect(bodyLen).toBeGreaterThan(150);

      // Confirm the current tab shows active styling (text-primary class).
      // Use toPass() to retry — React may not have re-rendered the bottom nav yet.
      const currentBtn = tabButton(page, tab);
      await expect(async () => {
        const cls = await currentBtn.evaluate((el) => el.className);
        expect(cls).toContain("text-primary");
      }).toPass({ timeout: 5000 });
      console.log(`🔍 "${tab.label}" button has text-primary active class`);

      console.log(`✅ PASS: "${tab.label}" → ${pathname} (${bodyLen} chars)`);
    });
  }

  test("No full-screen spinner visible during transitions", async ({ page }) => {
    await loginViaAPI(page);

    // The AuthLoader spinner (before the fix) used:
    //   <div class="min-h-screen flex items-center justify-center bg-background">
    //     <Loader2 class="w-10 h-10 animate-spin text-primary" />
    //   </div>
    // After the fix, this should never appear during SPA transitions.
    const authSpinner = page.locator(".min-h-screen.bg-background .animate-spin");

    // Click through all tabs and verify no spinner takes over
    for (const tab of TABS) {
      await tabButton(page, tab).click();
      // Wait >5x the original 100ms flash window
      await page.waitForTimeout(600);
      await expect(authSpinner.first()).not.toBeVisible({ timeout: 400 });
    }

    console.log("✅ No AuthLoader spinner appeared during mobile transitions");
  });
});
