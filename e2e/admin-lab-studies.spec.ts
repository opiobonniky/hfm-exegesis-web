import { expect, test } from "@playwright/test";
import type { AdminLabStudy, LabStudyFields } from "../src/features/Admin/types/labStudies";

// Start Vite on port 4175 with VITE_API_URL=http://127.0.0.1:4199.
test.use({
  baseURL: process.env.LAB_ADMIN_TEST_URL ?? "http://127.0.0.1:4175",
  locale: "en-US",
  serviceWorkers: "block",
});

test("admin creates, reviews, edits, publishes, archives, and deletes a study on fixed URLs", async ({ page }) => {
  await page.routeWebSocket(/^ws:\/\/localhost:8080\/\?token=/, () => {});
  await page.addInitScript(() => {
    localStorage.setItem("auth_token", "browser-admin-fixture");
    localStorage.setItem("user_data", JSON.stringify({ id: "admin-fixture", username: "admin", userRole: 1 }));
  });
  let study: AdminLabStudy | null = null;
  let failDetail = false;
  let releaseList!: () => void;
  const listReady = new Promise<void>(resolve => { releaseList = resolve; });
  let releaseStudy!: () => void;
  const studyReady = new Promise<void>(resolve => { releaseStudy = resolve; });
  let releaseDetail!: () => void;
  const detailReady = new Promise<void>(resolve => { releaseDetail = resolve; });
  const persisted: { studyId?: string; publish?: boolean }[] = [];
  const chapterRequests = new Map<number, number>();
  await page.route("http://127.0.0.1:4199/**", async route => {
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
    };
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ headers, status: 204 });
      return;
    }
    const action = new URL(route.request().url()).pathname;
    const body = route.request().postDataJSON() ?? {};
    let returnData: unknown = null;
    let status = 200;
    let json: unknown = null;
    switch (action) {
      case "/admin/lab-studies/list":
        await listReady;
        returnData = {
          items: study ? [{ ...study, firstPassage: study.sessions[0]?.reference, sessionCount: study.sessions.length }] : [],
          total: study ? 1 : 0, pageSize: 25,
        };
        break;
      case "/admin/lab-studies/detail":
        expect(body.studyId).toBe("fixture-study");
        await studyReady;
        if (failDetail) await detailReady;
        status = failDetail ? 503 : 200;
        returnData = study;
        break;
      case "/admin/lab-studies/reading-plans":
        returnData = [];
        break;
      case "/admin/lab-studies/save":
        persisted.push(body);
        study = {
          ...(body as LabStudyFields), id: "fixture-study", plan: null,
          revision: (study?.revision ?? -1) + 1,
          status: body.publish || study?.status === "published" ? "published" : "draft",
        };
        returnData = study;
        break;
      case "/admin/lab-studies/archive":
        if (study) study = { ...study, status: "archived", revision: study.revision + 1 };
        returnData = { id: body.studyId };
        break;
      case "/admin/lab-studies/delete":
        expect(body).toMatchObject({ studyId: "fixture-study", revision: 4 });
        study = null;
        returnData = { id: body.studyId };
        break;
      case "/translations/catalog":
        json = { success: true, data: [
          { id: "Berean", name: "Berean Standard Bible", shortName: "BSB", language: "en", description: null, copyright: null, link: null },
        ] };
        break;
      case "/translations/BSB/verses":
        expect(body.bookName).toBe("Genesis");
        chapterRequests.set(body.chapter, (chapterRequests.get(body.chapter) ?? 0) + 1);
        if (body.chapter === 1 && chapterRequests.get(body.chapter) !== 1) {
          status = 503;
          break;
        }
        json = { success: true, data: {
          bookNumber: 1, bookName: "Genesis", chapterNumber: body.chapter,
          verses: Array.from({ length: 31 }, (_, index) => ({
            verseNumber: index + 1, text: `Verse ${index + 1} of Genesis ${body.chapter}.`,
          })),
        } };
        break;
    }
    await route.fulfill({ headers, status, json: json ?? { returnCode: status, returnData, returnMessage: status === 503 ? "Try again later" : "" } });
  });

  async function selectReference(name: string, value: string) {
    const trigger = page.getByRole("combobox", { name, exact: true });
    await trigger.click();
    const search = page.locator('[role="dialog"][data-state="open"]').getByPlaceholder("Search...", { exact: true });
    await search.fill(value);
    await search.press("Enter");
    await expect(trigger).toHaveText(value);
  }

  async function selectPathway(label: string) {
    await page.getByRole("combobox", { name: "Pathway", exact: true }).click();
    await page.getByRole("option", { name: label, exact: true }).click();
  }

  await page.goto("/admin/lab-studies");
  const loadingTable = page.locator('table[aria-busy="true"]');
  await expect(loadingTable).toBeVisible();
  await expect(loadingTable.locator("tbody tr")).toHaveCount(5);
  releaseList();
  await expect(page.getByText("No Lab studies match these filters.")).toBeVisible();
  await expect(loadingTable).toHaveCount(0);
  await page.getByRole("button", { name: "Add Lab Study" }).click();
  await expect(page).toHaveURL("/add-lab-study");
  await expect(page.getByText("No active plans match your search.")).toBeVisible();
  await expect(page.getByPlaceholder("e.g. Hope in Three Days")).toBeVisible();
  await expect(page.getByLabel("Title", { exact: true })).toHaveAttribute("placeholder", "Select a reading plan to use its title");
  for (const [pathway, hint] of [
    ["Book by Book", "e.g. The Gospel of John"],
    ["Topical Study", "e.g. Learning to Pray"],
    ["Bible Survey", "e.g. The Story of the Bible"],
  ]) {
    await selectPathway(pathway);
    await expect(page.getByLabel("Title", { exact: true })).toHaveAttribute("placeholder", hint);
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue("");
  }
  await expect(page.getByRole("combobox", { name: "Pathway", exact: true })).toHaveText("Bible Survey");
  await page.getByLabel("Title", { exact: true }).fill("The Story of the Bible");
  await page.getByLabel("What this study helps you explore").fill("Trace creation and promise.");
  await page.getByRole("textbox", { name: "Scope", exact: true }).fill("Two passages in Genesis.");
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  for (const [chapter, end] of [[12, 3], [1, 5]]) {
    if (chapter === 1) {
      await page.getByRole("button", { name: "1. Study Details" }).click();
      await selectPathway("Book by Book");
      await page.getByRole("button", { name: "2. Sessions" }).click();
    }
    await page.getByRole("button", { name: "Add session" }).click();
    await expect(page.getByRole("combobox", { name: "Bible version", exact: true })).toHaveText("BSB — Berean Standard Bible");
    const book = page.getByRole("combobox", { name: "Book", exact: true });
    if (chapter === 12) await selectReference("Book", "Genesis");
    else await expect(book).toBeDisabled();
    await expect(book).toHaveText("Genesis");
    await selectReference("Chapter", String(chapter));
    await page.getByRole("button", { name: "Verse range" }).click();
    await selectReference("From verse", "1");
    await expect(page.getByRole("button", { name: "Add session" })).toHaveCount(0);
    await selectReference("Through verse", String(end));
    await expect(page.getByText(`Selected: Genesis ${chapter}:1–${end}`)).toBeVisible();
    await expect(page.getByText(`1. Verse 1 of Genesis ${chapter}.`)).toBeVisible();
    await expect(page.getByRole("button", { name: "Use this passage" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toHaveCount(0);
    await expect(page.getByText(`${chapter === 12 ? 1 : 2}. Genesis ${chapter}:1–${end}`, { exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "Move up Genesis 1:1–5" }).click();
  await page.getByRole("button", { name: "1. Study Details" }).click();
  await selectPathway("Bible Survey");
  await page.getByRole("button", { name: "3. Review" }).click();
  await expect(page.getByText("First Passage: Genesis 1:1–5")).toBeVisible();
  await page.getByRole("button", { name: "Edit session 1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Session 1 · Choose a Lab passage" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Through verse", exact: true })).toHaveText("5");
  await selectReference("Through verse", "6");
  await page.getByRole("button", { name: "Done editing session 1", exact: true }).click();
  const session = page.getByRole("listitem").filter({ has: page.getByText("1. Genesis 1:1–6", { exact: true }) });
  await expect(session.getByText("1. Verse 1 of Genesis 1.")).toBeVisible();
  await expect(session.getByText("6. Verse 6 of Genesis 1.")).toHaveCount(0);
  await session.getByRole("button", { name: "Show full passage" }).click();
  await expect(session.getByText("6. Verse 6 of Genesis 1.")).toBeVisible();
  await session.getByRole("button", { name: "Show less" }).click();
  await expect(session.getByText("6. Verse 6 of Genesis 1.")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("First Passage: Genesis 1:1–6")).toBeVisible();
  await page.getByRole("button", { name: "Save Draft" }).click();
  await expect(page).toHaveURL("/admin/lab-study-detail");
  await expect(page.getByRole("status").filter({ hasText: "Loading Lab study details…" })).toBeAttached();
  releaseStudy();
  await expect(page.getByText("Bible Survey · Draft")).toBeVisible();
  await expect(page.getByText("Genesis 1:1–6", { exact: true })).toHaveCount(2);
  const detailSession = page.getByRole("listitem").filter({ has: page.getByText("Genesis 1:1–6", { exact: true }) });
  await expect(detailSession.getByText("1. Verse 1 of Genesis 1.")).toBeVisible();
  await expect(detailSession.getByText("6. Verse 6 of Genesis 1.")).toHaveCount(0);
  await detailSession.getByRole("button", { name: "Show full passage" }).click();
  await expect(detailSession.getByText("6. Verse 6 of Genesis 1.")).toBeVisible();
  await detailSession.getByRole("button", { name: "Show less" }).click();
  await expect(detailSession.getByText("6. Verse 6 of Genesis 1.")).toHaveCount(0);
  expect(persisted[0].studyId).toBeUndefined();

  failDetail = true;
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page).toHaveURL("/add-lab-study");
  await expect(page.getByRole("status").filter({ hasText: "Loading Lab study editor…" })).toBeAttached();
  releaseDetail();
  await expect(page.getByRole("alert").filter({ hasText: "Try again later" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save Draft" })).toHaveCount(0);
  failDetail = false;
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue("The Story of the Bible");
  await page.getByRole("textbox", { name: "Scope", exact: true }).fill("Creation and promise.");
  await page.getByRole("button", { name: "3. Review" }).click();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page).toHaveURL("/admin/lab-study-detail");
  await expect(page.getByText("Bible Survey · Published")).toBeVisible();
  expect(persisted[1]).toMatchObject({ studyId: "fixture-study", publish: true });

  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByLabel("Pathway")).toBeDisabled();
  await page.getByRole("button", { name: "2. Sessions" }).click();
  await expect(page.getByRole("button", { name: "Add session" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Move (up|down)/ })).toHaveCount(0);
  const remove = page.getByRole("button", { name: /^Remove session \d+$/ });
  await expect(remove).toHaveCount(1);
  await remove.click();
  await expect(remove).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add session" })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit session 1", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Book", exact: true })).toBeDisabled();
  await expect(page.getByRole("combobox", { name: "Chapter", exact: true })).toBeDisabled();
  await selectReference("Through verse", "7");
  await page.getByRole("button", { name: "Save Changes", exact: true }).click();
  await expect(page).toHaveURL("/admin/lab-study-detail");
  await expect(page.getByText("Bible Survey · Published")).toBeVisible();
  await expect(page.getByText("Genesis 1:1–7", { exact: true })).toHaveCount(2);
  await expect(page.getByText("Genesis 12:1–3", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("button", { name: "2. Sessions" }).click();
  await page.getByRole("button", { name: "Add session" }).click();
  await selectReference("Book", "Genesis");
  await expect(page.getByText("Unable to load this passage. Please retry.")).toHaveCount(0);
  expect(chapterRequests.get(1)).toBe(1);
  await selectReference("Chapter", "2");
  await selectReference("Verse", "4");
  await page.getByRole("button", { name: "Save Changes", exact: true }).click();
  await expect(page).toHaveURL("/admin/lab-study-detail");
  await expect(page.getByText("Genesis 2:4", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await page.getByRole("button", { name: "Archive study", exact: true }).click();
  await expect(page.getByText("Bible Survey · Archived")).toBeVisible();
  await page.getByRole("button", { name: "Delete Lab study" }).click();
  await expect(page.getByText("Delete this Lab study?")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Copy to New Draft" }).click();
  await expect(page).toHaveURL("/add-lab-study");
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue("The Story of the Bible");
  await expect(page.getByLabel("Pathway")).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL("/admin/lab-study-detail");
  await page.getByRole("button", { name: "Delete Lab study" }).click();
  await page.getByRole("button", { name: "Delete study", exact: true }).click();
  await expect(page).toHaveURL("/admin/lab-studies");
  await expect(page.getByText("No Lab studies match these filters.")).toBeVisible();
  await page.goto("/admin/lab-studies");
  await page.getByRole("button", { name: "Add Lab Study" }).click();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue("");
});
