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
      await expect(page.getByRole("heading", { name: "Why We Built Exegesis Project" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Craig Lynch" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Tom Donovan" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Explore Reading Plans" })).toHaveAttribute("href", "/#plans");
    }
  }
  await nav.getByRole("button", { name: "Features" }).click();
  await expect(page).toHaveURL(/\/#features$/);
  await expect(nav.getByRole("button", { name: "Features" })).toHaveAttribute("aria-current", "true");
  await nav.getByRole("button", { name: "Compare Plans" }).click();
  await expect(page).toHaveURL("/plans");
  await expect(page.getByRole("heading", { name: "Compare Plans", level: 1 })).toBeInViewport();
  await expect(page.getByText("$10 per month", { exact: true })).toBeVisible();
  await expect(page.getByText("$29 per month", { exact: true })).toBeVisible();
  await expect(page.getByText("$59 per month", { exact: true })).toBeVisible();
  await expect(page.getByText("Includes up to 5 members")).toBeVisible();
  await expect(page.getByText("Includes up to 50 members")).toBeVisible();
  await expect(page.getByText("Additional members are $4.99 each per month.")).toBeVisible();
  await expect(page.getByText("Additional members are $2.99 each per month.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose Family" })).toBeDisabled();
  await expect(page.getByRole("table")).toHaveCount(0);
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
  await expect(drawer.getByRole("button", { name: "Founders" })).toHaveCount(0);
  await drawer.getByRole("button", { name: "Who We Are" }).click();
  await expect(page).toHaveURL(/\/who-we-are$/);
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await nav.getByRole("button", { name: "Menu", exact: true }).click();
  await drawer.getByRole("button", { name: /Study Approach/ }).click();
  await expect(page).toHaveURL(/\/#approach$/);
  await expect(page.getByRole("list", { name: "Study Approach" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("retired About links redirect and Habakkuk has one pair of quotation marks", async ({ page }) => {
  for (const path of ["/leadership", "/founders"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/who-we-are");
  }
  await page.goto("/our-vision");
  const verse = /^“Write the vision, and make it plain upon tables, that he may run that readeth it\.”$/;
  await expect(page.getByText(verse)).toHaveCount(2);
  await expect(page.locator("footer").getByText(verse)).toBeVisible();
});

test("Korean is selectable before signing in and persists after reload", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: /한국어/ }).click();
  await expect(page.getByRole("combobox")).toContainText("한국어");
  await page.reload();
  await expect(page.getByRole("combobox")).toContainText("한국어");
});

test("an available Family plan totals additional members and returns guests through sign-in", async ({ page }) => {
  await page.route("**/subscriptions/study-plans?*", route => route.fulfill({
    headers: { "access-control-allow-origin": "*" },
    json: { returnCode: 200, returnData: {
      plans: [{ id: "family", price: 2900, extraPrice: 499, includedMembers: 5, checkoutAvailable: true }],
      maxExtraMembers: 950,
    } },
  }));
  await page.goto("/plans");
  const family = page.locator("article").filter({ has: page.getByRole("heading", { name: "Family" }) });
  await family.getByRole("spinbutton", { name: /Additional members/ }).fill("2");
  await expect(family.getByText("Monthly total: $38.98")).toBeVisible();
  await family.getByRole("button", { name: "Choose Family" }).click();
  await expect(page).toHaveURL("/login?next=plans");
});

test("shared invitation keeps the invitation when the guest signs in", async ({ page }) => {
  await page.goto("/sower?invite=invite-for-verified-email");
  await expect(page).toHaveURL("/plans?invite=invite-for-verified-email");
  await expect(page.getByRole("heading", { name: "You have a plan invitation" })).toBeVisible();
  await page.getByRole("link", { name: "Sign in to accept" }).click();
  await expect(page).toHaveURL("/login?next=plans&invite=invite-for-verified-email");
});

test("signed-in Sower uses the new catalogue and lets a former Legacy reader check out", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({ id: "former-reader", userRole: 2 }));
    localStorage.setItem("subscription_data", JSON.stringify({ owner: "former-reader", tier: "legacy_sower_monthly" }));
  });
  const headers = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, GET, OPTIONS",
    "access-control-allow-headers": "authorization, content-type",
  };
  await page.route(/\/subscriptions\/(study-plans|status|members|create-checkout-session)(?:\?|$)/, async route => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ headers, status: 204 });
    const action = new URL(route.request().url()).pathname.split("/").at(-1);
    if (action === "create-checkout-session") {
      expect(route.request().postDataJSON()).toMatchObject({
        tier: "family", interval: "month", extraMembers: 2, returnTo: "/sower",
      });
      return route.fulfill({ headers, json: { returnCode: 200, returnData: { url: "/sower?subscription=cancelled" } } });
    }
    const returnData = action === "study-plans" ? { maxExtraMembers: 950, plans: [
      { id: "individual", price: 1000, includedMembers: 1, checkoutAvailable: true },
      { id: "family", price: 2900, includedMembers: 5, extraPrice: 499, checkoutAvailable: true },
      { id: "group", price: 5900, includedMembers: 50, extraPrice: 299, checkoutAvailable: true },
    ] } : action === "status" ? { subscriptionTier: "free" }
      : { limit: 0, members: [], membership: null, invitations: [] };
    return route.fulfill({ headers, json: { returnCode: 200, returnData } });
  });
  await page.goto("/sower");
  await expect(page.getByRole("heading", { name: "Compare Plans", level: 1 })).toBeVisible();
  const cards = page.getByRole("article");
  await expect(cards.getByRole("heading", { level: 2 })).toHaveText(["Individual", "Family", "Group"]);
  await expect(page.getByText(/Legacy Sower|Covenant Sower/)).toHaveCount(0);
  const family = cards.filter({ has: page.getByRole("heading", { name: "Family", exact: true }) });
  await family.getByRole("spinbutton").fill("2");
  await expect(family.getByText("Monthly total: $38.98")).toBeVisible();
  await family.getByRole("button", { name: "Choose Family" }).click();
  await expect(page).toHaveURL("/sower?subscription=cancelled");
  await expect(page.getByText(/Checkout was canceled/)).toBeVisible();
});

test("a free reader with no plan or invitation sees no plan management", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({ id: "free-reader", email: "free@example.com", userRole: 2 }));
  });
  await page.route("**/subscriptions/members", route => route.fulfill({
    headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type" },
    json: { returnCode: 200, returnData: { limit: 0, members: [], membership: null, invitations: [] } },
  }));
  await page.goto("/plans");
  await expect(page.getByRole("region", { name: "Manage your plan" })).toHaveCount(0);
});

test("dashboard links to My Plan and surfaces saved invitations without a socket event", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({ id: "invited-reader", userRole: 2 }));
  });
  let pending = false;
  let accepted = false;
  const corsHeaders = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type" };
  await page.route(/\/subscriptions\/status$/, async route => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ headers: corsHeaders, status: 204 });
    return route.fulfill({ headers: corsHeaders, json: { returnCode: 200, returnData: {
      subscriptionTier: "free",
      accessExpiresAt: null,
    } } });
  });
  await page.route(/\/subscriptions\/members(?:\/change)?$/, async route => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ headers, status: 204 });
    if (route.request().url().endsWith("/change")) {
      expect(route.request().postDataJSON()).toMatchObject({ action: "accept", id: "saved-invite" });
      pending = false;
      accepted = true;
    }
    return route.fulfill({ headers, json: { returnCode: 200, returnData: {
      limit: 0,
      members: [],
      membership: accepted ? { id: "saved-invite", ownerName: "Plan Owner", active: true } : null,
      invitations: pending ? [{ id: "saved-invite", ownerName: "Plan Owner" }] : [],
    } } });
  });
  await page.goto("/");
  await page.locator("header").getByRole("link", { name: "My Plan", exact: true }).click();
  await expect(page).toHaveURL("/sower");
  await expect(page.getByRole("heading", { name: "Compare Plans", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Manage your plan" })).toHaveCount(0);

  pending = true;
  await page.goto("/");
  const pendingInvitations = page.getByRole("complementary", { name: "Pending plan invitations" });
  await expect(pendingInvitations.getByText("Plan invitation from Plan Owner")).toBeVisible();
  await expect(page.getByRole("link", { name: "My Plan (1 pending)" })).toBeVisible();
  await pendingInvitations.getByRole("link", { name: "View invitation" }).click();
  await expect(page).toHaveURL("/sower?invite=saved-invite");
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(page.getByText(/Active membership/)).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "My Plan", exact: true })).toBeVisible();
  await page.goto("/");
  await expect(pendingInvitations).toHaveCount(0);
});

test("an invited reader can accept a pending invitation", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({ id: "invitee", email: "invited@example.com", userRole: 2 }));
  });
  let accepted = false;
  for (const name of ["members", "members/change"]) {
    await page.route(`**/subscriptions/${name}`, async route => {
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type" };
      if (route.request().method() === "OPTIONS") return route.fulfill({ headers, status: 204 });
      if (name === "members/change") {
        expect(route.request().postDataJSON()).toMatchObject({ action: "accept", id: "invite-1" });
        accepted = true;
      }
      return route.fulfill({ headers, json: { returnCode: 200, returnData: name === "members/change"
        ? { id: "invite-1", accepted: true }
        : { limit: 0, members: [], membership: accepted ? { id: "invite-1", ownerName: "Boni Brief", active: true } : null,
          invitations: accepted ? [] : [{ id: "invite-1", ownerName: "Boni Brief" }] },
      } });
    });
  }
  await page.goto("/plans");
  const panel = page.getByRole("region", { name: "Manage your plan" });
  await expect(panel.getByText("Plan invitation from Boni Brief")).toBeVisible();
  await panel.getByRole("button", { name: "Accept invitation" }).click();
  await expect(panel.getByText("Plan invitation from Boni Brief")).toHaveCount(0);
  await expect(panel.getByText("Active membership")).toBeVisible();
});

test("plan owner can reserve and share a seat separately from billing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-test-token");
    localStorage.setItem("user_data", JSON.stringify({ id: "owner", email: "owner@example.com", userRole: 2 }));
  });
  let reserved = false;
  for (const name of ["members", "members/change"]) {
    await page.route(`http://127.0.0.1:4199/subscriptions/${name}`, async route => {
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type" };
      if (route.request().method() === "OPTIONS") return route.fulfill({ headers, status: 204 });
      if (name === "members/change") {
        expect(route.request().postDataJSON()).toMatchObject({ action: "invite", email: "new@example.com" });
        reserved = true;
      }
      return route.fulfill({ headers, json: { returnCode: 200, returnData: name === "members/change"
        ? { id: "invitation-1", accepted: false }
        : { limit: 5, members: reserved ? [{ id: "invitation-1", email: "new@example.com", acceptedAt: null, withinLimit: true }] : [],
          membership: null, invitations: [] },
      } });
    });
  }
  await page.goto("/plans");
  const panel = page.getByRole("region", { name: "Manage your plan" });
  await expect(panel.getByText("Open seats: 4")).toBeVisible();
  await panel.getByLabel("Member email").fill("new@example.com");
  await panel.getByRole("button", { name: "Create invitation" }).click();
  await expect(panel.getByText(/Invitation created for new@example\.com/)).toBeVisible();
  await expect(panel.getByText("Open seats: 3")).toBeVisible();
  await expect(panel.getByRole("heading", { name: "Pending invitations" })).toBeVisible();
  await expect(panel.getByLabel("Invitation link")).toHaveValue(/\/sower\?invite=invitation-1$/);
  await panel.getByRole("button", { name: "Copy invitation link" }).first().click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/sower\?invite=invitation-1$/);
  await expect(panel.getByLabel("New total of additional members")).toHaveCount(0);
  await panel.getByRole("button", { name: "Seats and billing" }).click();
  await expect(panel.getByLabel("New total of additional members")).toBeVisible();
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
  const home = page.getByRole("link", { name: "Exegesis Project", exact: true });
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
