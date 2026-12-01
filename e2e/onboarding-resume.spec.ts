import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.ONBOARDING_TEST_URL ?? "http://127.0.0.1:4175",
  locale: "en-US",
});

test("resumes signup, Lab setup, and the saved study stage", async ({ page }) => {
  test.setTimeout(60_000);
  const account = {
    id: "browser-reader",
    username: "browser_reader",
    email: "reader@example.test",
    firstName: "Browser",
    lastName: "Reader",
    userRole: 2,
    token: "browser-test-token",
  };
  const password = "BrowserTest123";
  const passage = { bookName: "Genesis", chapter: 3, verseStart: 2, verseEnd: 3 };
  const session = {
    ...passage,
    id: "browser-study",
    userId: account.id,
    passageRef: "Genesis 3:2-3",
    currentStage: "look",
    completed: false,
    lookNotes: "",
    createdOn: "2026-01-01T00:00:00Z",
    updatedOn: "2026-01-01T00:00:00Z",
  };
  const starts: unknown[] = [];
  const photoUploads: unknown[] = [];
  let started = false;
  let rejectLookSave = true;

  // Vite's development client uses port 8080 even when the test server is on 4175.
  await page.routeWebSocket(/^ws:\/\/localhost:8080\/\?token=/, () => {});
  await page.route("https://api.ipify.org/**", (route) =>
    route.fulfill({ json: { ip: "192.0.2.1" } }),
  );
  // Start Vite with VITE_API_URL=http://127.0.0.1:4199 so no live account is used.
  await page.route("http://127.0.0.1:4199/**", async (route) => {
    const request = route.request();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
    };
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
      return;
    }
    let data: unknown = null;
    switch (new URL(request.url()).pathname) {
      case "/auth/check-email-availability":
        data = { available: true };
        break;
      case "/auth/verify-account":
      case "/auth/login":
        data = account;
        break;
      case "/auth/upload-profile-photo":
        photoUploads.push(request.postDataJSON().profilePhoto);
        data = { profilePhotoUrl: "/profile.png" };
        break;
      case "/exegesis/setup-status":
        data = { userId: account.id, firstSessionId: started ? session.id : null };
        break;
      case "/exegesis/catalog":
        data = [];
        break;
      case "/exegesis/start":
        starts.push(request.postDataJSON());
        started = true;
        data = session;
        break;
      case `/exegesis/${session.id}/look`:
        if (rejectLookSave) {
          rejectLookSave = false;
          await route.fulfill({ status: 500, headers, json: { returnCode: 500 } });
          return;
        }
        session.lookNotes = request.postDataJSON().notes;
        session.currentStage = "listen";
        data = session;
        break;
      case `/exegesis/${session.id}`:
      case "/exegesis/current":
        data = started ? session : null;
        break;
      case "/exegesis/history":
        data = { data: started ? [session] : [], total: Number(started), hasNext: false };
        break;
    }
    await route.fulfill({ headers, json: { returnCode: 200, returnData: data } });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  const brand = page.getByRole("link", { name: "EXEGESIS PROJECT", exact: true });
  await page.goto("/onboarding");
  await expect(brand).toBeVisible();
  await expect(page.getByText("WELCOME TO EXEGESIS PROJECT", { exact: true })).toBeVisible();
  await page.goto("/register");
  await expect(brand).toBeVisible();
  await expect(page.getByRole("heading", { name: "Make space to understand Scripture." })).toBeVisible();
  await expect(page.getByText("Account · Step 1 of 4")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByLabel("Name", { exact: true }).fill("Browser Reader");
  await page.getByLabel("Email", { exact: true }).fill(account.email);
  await page.getByRole("checkbox").check();
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await next.click();
  await expect(page.getByRole("heading", { name: "Add a profile picture" })).toBeVisible();
  await expect(page.getByText("Account · Step 2 of 4")).toBeVisible();
  const choosePhoto = page.getByRole("button", { name: "Choose profile photo" });
  const preview = page.getByRole("img", { name: "Profile photo preview" });
  const skipPhoto = page.getByRole("button", { name: "Skip for now" });
  await expect(skipPhoto).toBeVisible();
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+bG1sAAAAASUVORK5CYII=";
  for (const remove of [true, false]) {
    await choosePhoto.click();
    const dialog = page.getByRole("dialog", { name: "Choose profile photo" });
    await expect(dialog.getByRole("button", { name: "Camera" })).toBeVisible();
    const [fileChooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      dialog.getByRole("button", { name: "Choose from device" }).click(),
    ]);
    await fileChooser.setFiles({ name: "profile.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await expect(preview).toBeVisible();
    if (remove) {
      await page.getByRole("button", { name: "Remove photo" }).click();
      await expect(preview).toHaveCount(0);
      await expect(skipPhoto).toBeVisible();
    }
  }
  await page.reload();
  await expect(preview).toBeVisible();
  await next.click();
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Set your password" })).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Confirm password", { exact: true })).toHaveValue("");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Verification code").fill("123456");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Verify your email" })).toBeVisible();
  expect(photoUploads).toHaveLength(0);
  await expect(page.getByLabel("Verification code")).toHaveValue("");
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify your email" }).click();

  await expect(page.getByRole("heading", { name: "One passage. Five ways to pay attention." })).toBeVisible();
  await expect(brand).toBeVisible();
  expect(photoUploads).toEqual([`data:image/png;base64,${png}`]);
  await expect(page.getByText("Lab setup · Step 1 of 4")).toBeVisible();
  await page.getByRole("button", { name: "Choose where I start" }).click();
  await expect(page.getByRole("heading", { name: "How would you like to begin?" })).toBeVisible();
  await page.getByRole("button", { name: /Book by Book/ }).click();
  await page.getByRole("button", { name: "Continue to studies" }).click();
  await expect(page.getByRole("heading", { name: "Choose a real place to begin." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Choose a real place to begin." })).toBeVisible();
  await page.getByRole("button", { name: "Choose your own passage" }).click();
  await expect(page.getByRole("heading", { name: "Choose your own passage" })).toBeVisible();
  await page.getByRole("combobox", { name: "Book", exact: true }).click();
  await page.getByPlaceholder("Search books…").fill("Genesis");
  await page.getByRole("option", { name: "Genesis", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Book", exact: true })).toHaveText("Genesis");
  await page.getByLabel("Chapter", { exact: true }).fill("3");
  await page.getByLabel("Starting verse").fill("2");
  await page.getByLabel("Ending verse").fill("3");
  await page.getByRole("button", { name: "Use this passage" }).click();
  const daily = page.getByRole("button", { name: "Daily", exact: true });
  const deeper = page.getByRole("button", { name: /^Deeper/ });
  const rhythm = page.getByRole("heading", { name: "Choose a rhythm you can keep." });
  await daily.click();
  await deeper.click();
  await page.reload();
  await expect(rhythm).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(rhythm).toBeVisible();
  await expect(page.getByText(/Genesis 3:2–3/)).toBeVisible();
  await expect(daily).toHaveAttribute("aria-pressed", "true");
  await expect(deeper).toHaveAttribute("aria-pressed", "true");

  await page.evaluate(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_data");
  });
  await page.goto("/login");
  await page.locator('input[autocomplete="username"]').fill(account.email);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole("button", { name: "SIGN IN", exact: true }).click();
  await expect(rhythm).toBeVisible();

  await page.getByRole("button", { name: "Not now", exact: true }).click();
  await expect(page).not.toHaveURL(/\/onboarding/);
  await page.goto("/lab-home");
  await page.getByRole("link", { name: "Resume Lab setup" }).click();
  await expect(rhythm).toBeVisible();
  await expect(deeper).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Begin my first study" }).click();
  await expect(page).toHaveURL(/\/bible-study\?sessionId=browser-study/);
  await expect(page.getByRole("heading", { name: /Look — Read and Observe/ })).toBeVisible();
  expect(starts).toEqual([expect.objectContaining({ ...passage, expectedUserId: account.id })]);

  const observation = page.getByPlaceholder(/What did you observe/);
  const advance = page.getByRole("button", { name: /Continue to Listen/ });
  await observation.fill("A saved observation");
  await advance.click();
  await expect(page.getByText("Failed to save", { exact: true })).toBeVisible();
  await expect(observation).toHaveValue("A saved observation");
  await advance.click();
  const listen = page.getByRole("heading", { name: /Listen — Hear the Word/ });
  await expect(listen).toBeVisible();
  expect(session.lookNotes).toBe("A saved observation");
  await page.reload();
  await expect(listen).toBeVisible();
  await page.goto("/lab-home");
  await page.getByRole("button", { name: /Continue Study/ }).click();
  await expect(listen).toBeVisible();
  expect(starts).toHaveLength(1);
});
