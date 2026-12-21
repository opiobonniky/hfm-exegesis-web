import { expect, test } from "@playwright/test";

const entry = {
  id: 17, userId: "mobile-fixture", title: "A Morning Reflection",
  content: "I will seek wisdom and take time to listen today.",
  category: "prayer", bookName: "Genesis", chapter: 1, verseNumber: 1,
  createdOn: "2026-12-20T10:00:00Z", isOwner: true, isPublished: true,
};

for (const theme of ["light", "dark"]) {
  test(`Tools opens the dictionary, separate from Lab (${theme})`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(mode => {
      localStorage.setItem("theme_mode", mode);
      localStorage.setItem("lab_onboarding_dismissed", "true");
      localStorage.setItem("auth_token", "web.mobile-fixture");
      localStorage.setItem("user_data", JSON.stringify({ id: "mobile-fixture", userRole: 0, email: "reader@example.invalid" }));
    }, theme);
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && !url.pathname.startsWith("/api/")) return route.continue();
      return route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" },
        json: { returnCode: 200, returnData: {} },
      });
    });
    await page.goto("/bible-reader?translation=Berean");
    await page.locator("nav.safe-area-inset-bottom").getByRole("button", { name: "Tools" }).click();
    await expect(page).toHaveURL(/\/strongs-dictionary$/);
    await expect(page.getByRole("tab", { name: /Browse/ })).toBeVisible();
    await page.getByRole("button", { name: /Browse filters/i }).click();
    await expect(page.getByRole("combobox", { name: /Book/i }).first()).toBeVisible();
    await page.goto("/lab-home");
    await expect(page.getByRole("link", { name: /Strong's Dictionary/ })).toHaveAttribute("href", "/strongs-dictionary");
    await expect(page.getByRole("link", { name: /Study Bible/ })).toHaveAttribute("href", "/study-bible");
  });

  test(`Journal mobile modes and cards (${theme})`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(mode => {
      localStorage.setItem("theme_mode", mode);
      localStorage.setItem("auth_token", "web.mobile-fixture");
      localStorage.setItem("user_data", JSON.stringify({ id: "mobile-fixture", userRole: 1, email: "admin@example.invalid" }));
    }, theme);
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && !url.pathname.startsWith("/api/")) return route.continue();
      if (url.pathname.endsWith("/ledger/list") || url.pathname.endsWith("/ledger/discover")) {
        return route.fulfill({ headers: { "Access-Control-Allow-Origin": "*" }, json: {
          returnCode: 200, returnData: { entries: [entry], totalPages: 1 },
        } });
      }
      return route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" },
        json: { returnCode: 200, returnData: {} },
      });
    });
    await page.goto("/journal");
    await expect(page.getByRole("button", { name: /^A Morning Reflection/ })).toBeVisible();
    await page.getByRole("button", { name: /Community/ }).click();
    await expect(page.getByRole("button", { name: /Community/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /^A Morning Reflection/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
