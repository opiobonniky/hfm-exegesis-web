import { expect, test } from "@playwright/test";

test("admin sign-out replaces the dashboard with the login page", async ({ page, baseURL }) => {
  const appOrigin = new URL(baseURL!).origin;
  await page.addInitScript(() => {
    if (sessionStorage.getItem("admin-logout-fixture")) return;
    sessionStorage.setItem("admin-logout-fixture", "1");
    localStorage.setItem("auth_token", "web.admin-logout-fixture");
    localStorage.setItem("user_data", JSON.stringify({
      id: "admin-logout-fixture",
      email: "admin@example.invalid",
      userRole: 1,
    }));
  });

  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === appOrigin && !url.pathname.startsWith("/api/")) {
      await route.continue();
    } else if (request.method() === "OPTIONS" || ["fetch", "xhr"].includes(request.resourceType())) {
      await route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" },
        json: { returnCode: 200, returnData: {} },
      });
    } else {
      await route.abort();
    }
  });

  await page.goto("/");
  const loginDocument = page.waitForRequest(request =>
    request.isNavigationRequest() && request.url() === `${appOrigin}/login`,
  );
  await page.getByRole("button", { name: "Sign Out", exact: true }).click();
  await loginDocument;
  await expect(page).toHaveURL(`${appOrigin}/login`);
  expect(await page.evaluate(() => localStorage.getItem("auth_token"))).toBeNull();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});
