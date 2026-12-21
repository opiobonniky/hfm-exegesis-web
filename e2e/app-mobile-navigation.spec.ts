import { expect, test } from "@playwright/test";

for (const width of [320, 390, 667]) {
  for (const theme of ["light", "dark"]) {
    test(`mobile app navigation fits ${width}px (${theme})`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      await page.setViewportSize({ width, height: width === 667 ? 375 : 844 });
      await page.addInitScript(mode => {
        localStorage.setItem("theme_mode", mode);
        localStorage.setItem("auth_token", "web.mobile-navigation-fixture");
        localStorage.setItem("user_data", JSON.stringify({
          id: "mobile-navigation-fixture", email: "reader@example.invalid", userRole: 0,
        }));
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
      const trigger = page.locator('[data-sidebar="trigger"]');
      await expect(trigger).toBeVisible();
      await expect(page.getByRole("button", { name: /select chapter/i })).toBeVisible();
      await expect(page.locator("header").getByRole("button", { name: /^search$/i })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await trigger.click();
      const drawer = page.locator('[data-sidebar="sidebar"][data-mobile="true"]');
      await expect(drawer).toBeVisible();
      await expect(drawer.getByRole("img", { name: /Exegesis/i })).toBeVisible();
      await expect(drawer.getByRole("button", { name: /sign out/i })).toBeInViewport();
      await expect(drawer).toBeInViewport({ ratio: 0.99 });
      const item = drawer.getByRole("link", { name: "Search Bible" });
      await expect(item).toBeVisible();
      await item.click();
      await expect(drawer).not.toBeVisible();
      await expect(page).toHaveURL(/\/search/);
      await expect(page.locator('nav[aria-label="Mobile navigation"], nav.fixed.bottom-0').first()).toBeVisible();
    });
  }
}
