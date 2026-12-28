import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("the first homepage rendered is the real landing page", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  const html = await response!.text();
  expect(html).not.toMatch(/public-home-preview|startup-placeholder/);
  await expect(page.locator("#home h1")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator("#plans h2")).toBeVisible();
});

test("the dashboard and sidebar are usable while requests are pending", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "web.home-fixture");
    localStorage.setItem("user_data", JSON.stringify({ id: "reader", firstName: "Test", userRole: 0 }));
  });
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/*", async route => {
    if (route.request().method() !== "POST") return route.continue();
    await pending;
    await route.abort();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Make room for the Word.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Bible app" })).toBeEnabled();
    await expect(page.locator("#home")).toHaveCount(0);
  } finally {
    release();
  }
});

test("Home uses the root URL from the desktop menu and the mobile drawer", async ({ page }) => {
  await page.goto("/#home");
  await expect(page).toHaveURL(/\/$/);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const select = async (name: string) => {
      if (width === 390) await page.getByRole("button", { name: "Menu", exact: true }).click();
      await page.getByRole("button", { name, exact: true }).click();
    };
    await select("Features");
    await expect(page).toHaveURL(/\/#features$/);
    await expect(page.locator("#features h2")).toBeInViewport();
    await select("Home");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#home h1")).toBeInViewport();
  }
});
