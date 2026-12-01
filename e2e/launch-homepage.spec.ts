import { expect, test } from "@playwright/test";

test("launch homepage renders and handles signup, retries and duplicates", async ({ page }) => {
  // Prevent Vite from reloading the page when this test uses a separate preview server.
  await page.routeWebSocket(/^ws:\/\/localhost:8080\/\?token=/, () => {});
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/launch/");
  const eyebrow = page.getByText("COMING SOON", { exact: true });
  const heading = page.getByRole("heading", { level: 1 });
  await expect(eyebrow).toBeVisible();
  expect(await eyebrow.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  await expect(heading).toHaveText("A Bible Study App to Read, Understand, and Apply Scripture");
  expect((await eyebrow.boundingBox())!.y).toBeLessThan((await heading.boundingBox())!.y);
  await expect(page.getByRole("banner").getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Privacy Policy" })).toHaveCount(2);
  await expect(page.locator(".feature-grid > li")).toHaveCount(6);
  await expect(page.locator(".approach-grid h3")).toHaveText(["Look", "Listen", "Learn", "Abide", "Apply"]);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");

  const form = page.locator("#launch-updates");
  const email = page.getByLabel("Email address");
  const submit = form.getByRole("button", { name: "Notify Me at Launch" });
  const status = form.getByRole("status");
  const toast = page.locator("#signup-toast");

  await page.getByRole("link", { name: "Notify Me at Launch" }).click();
  await expect(page).toHaveURL(/#launch-updates$/);
  await expect(email).toBeFocused();
  await submit.click();
  await expect(status).toBeEmpty();

  await email.fill("try@failure.example");
  await submit.click();
  await expect(toast.getByRole("alert")).toHaveText("We couldn’t complete your signup. Please try again.");
  await expect(toast).toHaveCSS("background-color", "rgb(255, 241, 242)");
  await expect(status).toBeEmpty();
  await expect(email).toHaveValue("try@failure.example");
  await page.getByRole("button", { name: "Dismiss signup message" }).click();
  await expect(toast).toBeHidden();
  await expect(email).toBeFocused();

  const address = `launch-${Date.now()}@example.test`;
  await email.fill(address);
  await submit.click();
  await expect(toast.getByRole("status")).toContainText("You’re on the list!");
  await expect(toast).toHaveCSS("background-color", "rgb(236, 253, 245)");
  await email.fill(address);
  await submit.click();
  await expect(status).toContainText("If this address can receive launch updates");
  await expect(toast).toBeHidden();

  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.evaluate(() => {
      const form = document.querySelector("#launch-updates")!.getBoundingClientRect();
      const preview = document.querySelector(".preview-frame")!.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        separated: innerWidth < 928 ? form.bottom <= preview.top : form.right <= preview.left,
      };
    });
    expect(bounds, `${width}px`).toEqual({ overflow: false, separated: true });
  }
});
