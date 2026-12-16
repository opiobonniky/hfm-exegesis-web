import { expect, test, type Page } from "@playwright/test";

test.use({
  baseURL: process.env.PUBLIC_REVISION_TEST_URL ?? "http://localhost:8080",
  serviceWorkers: "block",
  reducedMotion: "reduce",
});

async function pauseAppScripts(page: Page) {
  let resume!: () => void;
  const ready = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/*", async route => {
    if (route.request().resourceType() === "script") await ready;
    await route.continue();
  });
  return resume;
}

test("a first-time visitor gets public content and working links before the app bundle", async ({ page }) => {
  const resume = await pauseAppScripts(page);
  try {
    await page.goto("/", { waitUntil: "commit" });
    const preview = page.locator("#public-home-preview");
    await expect(preview.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(preview.getByText(/Build a meaningful habit/)).toBeVisible();
    await expect(preview.getByRole("link", { name: "Start Reading Free" })).toHaveAttribute("href", "/register");
    await expect(preview.getByRole("link", { name: "Sign In" })).toHaveAttribute("href", "/login");
    await expect(page.locator("#home")).toHaveCount(0);
    await expect(page.locator(".startup-placeholder")).toBeHidden();
    await preview.getByRole("link", { name: "Explore Reading Plans" }).click();
    await expect(page).toHaveURL("/#plans");
    await expect(preview.getByText("Romans: Righteousness by Faith")).toBeInViewport();
    resume();
    await expect(page.locator("#home h1")).toBeVisible();
    await expect(preview).toHaveCount(0);
  } finally {
    resume();
  }
});

test("Sign In navigates even while the app scripts are paused", async ({ page }) => {
  const resume = await pauseAppScripts(page);
  try {
    await page.goto("/", { waitUntil: "commit" });
    await page.locator("#public-home-preview").getByRole("link", { name: "Sign In" }).click({ noWaitAfter: true });
    await expect(page).toHaveURL("/login");
    await expect(page.locator("#public-home-preview")).toHaveCount(0);
  } finally {
    resume();
  }
});

for (const [scenario, values] of [
  ["a returning user", { auth_token: "web.fixture", user_data: '{"id":"reader"}' }],
  ["a visitor with a saved language", { "exegesis-language": "es" }],
] as const) {
  test(`the English homepage preview is hidden for ${scenario}`, async ({ page }) => {
    await page.addInitScript(entries => {
      for (const [key, value] of entries) localStorage.setItem(key, value);
    }, Object.entries(values));
    const resume = await pauseAppScripts(page);
    try {
      await page.goto("/", { waitUntil: "commit" });
      const preview = page.locator("#public-home-preview");
      await expect(preview).toHaveAttribute("hidden", "");
    } finally {
      resume();
    }
  });
}
