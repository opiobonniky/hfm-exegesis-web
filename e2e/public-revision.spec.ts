import { expect, test } from "@playwright/test";

// Run Vite with VITE_API_URL=http://127.0.0.1:4199 on port 4175 for these fixtures.
test.use({
  baseURL: process.env.PUBLIC_REVISION_TEST_URL ?? "http://127.0.0.1:4175",
  locale: "en-US",
  serviceWorkers: "block",
  reducedMotion: "reduce",
});

const logo = /exegesis_bg_rm(?:-[\w-]+)?\.webp/;
const menuOrder = ["Home", "Features", "Study Approach", "Reading Plans", "About Us", "Compare Plans", "Contact Us"];
const aboutPages = [
  ["Who We Are", "/who-we-are"],
  ["Our Vision", "/our-vision"],
  ["Our Mission", "/our-mission"],
  ["Our Goals", "/our-goals"],
  ["Leadership", "/leadership"],
  ["Founders", "/founders"],
];
const steps = ["Look", "Listen", "Learn", "Abide", "Apply"];

test.beforeEach(async ({ page }) => {
  // The Vite HMR client uses port 8080 even when the fixture server uses 4175.
  await page.routeWebSocket(/^ws:\/\/localhost:8080\/\?token=/, () => {});
  await page.route("http://127.0.0.1:4199/**", async (route) => {
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
    };
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ headers, status: 204 });
      return;
    }
    const path = new URL(route.request().url()).pathname;
    const returnData = path === "/bible/get-home-stats" ? { chaptersRead: 7 } : null;
    await route.fulfill({ headers, json: { returnCode: 200, returnData } });
  });
});

test("landing, About pages and legal pages share the public navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("button")).toHaveText(menuOrder);
  const navLogo = nav.getByRole("img", { name: "Exegesis Project", exact: true });
  await expect(navLogo).toHaveAttribute("src", logo);
  await expect.poll(() => navLogo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("footer")).toContainText(/© \d{4} Exegesis Project/);
  await expect(page.getByRole("list", { name: "Study Approach" }).getByRole("heading")).toHaveText(steps);

  for (const [title, path] of aboutPages) {
    await nav.getByRole("button", { name: "About Us" }).click();
    await expect(page.getByRole("menuitem")).toHaveText(aboutPages.map(([name]) => name));
    await page.getByRole("menuitem", { name: title }).click();
    await expect(page).toHaveURL(path);
    await expect(nav.getByRole("button")).toHaveText(menuOrder);
    await expect(navLogo).toHaveAttribute("src", logo);
    if (path === "/who-we-are") {
      await expect(page.getByText(/^At Exegesis Project, we believe/)).toBeVisible();
    }
  }
  await nav.getByRole("button", { name: "Features" }).click();
  await expect(page).toHaveURL(/\/#features$/);
  await expect(nav.getByRole("button", { name: "Features" })).toHaveAttribute("aria-current", "true");
  await nav.getByRole("button", { name: "Compare Plans" }).click();
  await expect(page).toHaveURL("/plans");
  await expect(page.getByRole("heading", { name: "Compare Plans", level: 1 })).toBeInViewport();
  await expect(nav.getByRole("button")).toHaveText(menuOrder);
  await nav.getByRole("button", { name: "Reading Plans" }).click();
  await expect(page).toHaveURL(/\/#plans$/);
  await expect(nav.getByRole("button", { name: "Reading Plans" })).toHaveAttribute("aria-current", "true");

  const legal = page.getByRole("navigation", { name: "Legal" });
  for (const [title, heading] of [
    ["Terms of Service", "1. Acceptance of these Terms"],
    ["Privacy Policy", "1. Overview"],
    ["Payment Agreement", "Subscriptions and payments"],
    ["Liability Disclaimer", "Limitation of liability"],
    ["Acceptable Use Policy", "Acceptable use"],
  ]) {
    await legal.getByRole("link", { name: title }).click();
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await nav.getByRole("button", { name: "Menu", exact: true }).click();
  const drawer = page.getByRole("navigation", { name: "Mobile menu" });
  await drawer.getByRole("button", { name: /About Us/ }).click();
  await expect(drawer.getByRole("button", { name: "Founders" })).toBeVisible();
  await drawer.getByRole("button", { name: "Founders" }).click();
  await expect(page).toHaveURL(/\/founders$/);
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await nav.getByRole("button", { name: "Menu", exact: true }).click();
  await drawer.getByRole("button", { name: /Study Approach/ }).click();
  await expect(page).toHaveURL(/\/#approach$/);
  await expect(page.getByRole("list", { name: "Study Approach" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("login centers Word on its own line", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  const headline = page.getByRole("heading", { name: "Experience the Word like never before." });
  const word = headline.getByText("Word", { exact: true });
  await expect(word).toBeVisible();
  await expect(word).toHaveCSS("display", "block");
  await expect(word).toHaveCSS("text-align", "center");
  const logos = page.getByRole("img", { name: "Exegesis Project", exact: true });
  await expect(logos).toHaveCount(2);
  for (const image of await logos.all()) {
    await expect(image).toHaveAttribute("src", logo);
  }
});

test("account pages and web install metadata use the full app name", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/forgot-password");
  const home = page.getByRole("link", { name: "EXEGESIS PROJECT", exact: true });
  await expect(home).toBeVisible();
  await expect(home).toHaveAttribute("href", "/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute("content", "Exegesis Project");
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "Exegesis Project");
  const manifest = await page.request.get("/manifest.json");
  expect(await manifest.json()).toMatchObject({ name: "Exegesis Project", short_name: "Exegesis Project" });
});

test("guests can return home from the Bible reader without losing the reader history entry", async ({ page }) => {
  const readerUrl = "/bible-reader?translation=Berean";
  const landingTitle = page.getByRole("heading", {
    name: "A Bible Study App to Read, Understand, and Apply Scripture",
    level: 1,
  });
  const guestNav = page.getByRole("navigation", { name: "Guest navigation" });

  await page.goto("/");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.getByRole("button", { name: "Continue to Reader" }).click();
  await page.goto(readerUrl);
  await expect(page).toHaveURL(readerUrl);
  await guestNav.getByRole("link", { name: "Home" }).click();
  await expect(landingTitle).toBeVisible();
  await expect(page).toHaveURL("/");

  await page.reload();
  await expect(landingTitle).toBeVisible();
  await expect(page).toHaveURL("/");
  await page.goBack();
  await expect(guestNav).toBeVisible();
  await expect(page).toHaveURL(readerUrl);
  await expect(page).toHaveTitle(/ \| Exegesis Project$/);
});

test("signed-in readers see all study steps above the dashboard statistics", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({
      id: "browser-reader",
      firstName: "Browser",
      username: "browser_reader",
      userRole: 2,
    }));
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const list = page.getByRole("list", { name: "Study Approach" });
  const stats = page.getByRole("region", { name: "Your study statistics" });
  await expect(list.getByRole("heading")).toHaveText(steps);
  await expect(page).toHaveTitle(/ \| Exegesis Project$/);
  await expect(stats.getByText("7", { exact: true })).toBeVisible();

  for (const [width, rows] of [[1440, 1], [1024, 2], [390, 3], [320, 5]]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(list).toBeVisible();
    expect(await list.evaluate((element) => {
      const cards = Array.from(element.children, (child) => child.getBoundingClientRect());
      return new Set(cards.map((card) => card.top)).size;
    })).toBe(rows);
    const listBounds = await list.boundingBox();
    const statsBounds = await stats.boundingBox();
    expect(listBounds!.y + listBounds!.height).toBeLessThan(statsBounds!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
