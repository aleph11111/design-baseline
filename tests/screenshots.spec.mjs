// One baseline per kind:page archetype per device, and one per kind:phone-page archetype at phone only (playwright.config.mjs).
import fs from "node:fs";
import { expect, test } from "@playwright/test";

const manifest = JSON.parse(fs.readFileSync(new URL("../docs/archetypes/MANIFEST.json", import.meta.url), "utf8"));

for (const { slug } of manifest.archetypes.filter((a) => a.kind === "page")) {
  test(slug, async ({ page }) => {
    // demos derive "today" from the clock; pin it so baselines don't move daily
    await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
    await page.goto(`/#/a/${slug}`);
    await page.waitForSelector(".db-content-column h1");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${slug}.png`);
  });
}

// Phone-surface pages (ADR-0019): phone device only, on the phone route inside PhoneShell.
// One baseline per phone-page MANIFEST entry (phone-detail-stack.png, phone-thread.png, ...).
for (const { slug } of manifest.archetypes.filter((a) => a.kind === "phone-page")) {
  test(slug, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone", "phone-page archetypes are baselined at phone only");
    await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
    await page.goto(`/#/phone/${slug}`);
    await page.waitForSelector('[data-slot="phone-shell"] h1');
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${slug}.png`);
  });
}

// The phone header surface (ADR-0020 §4) in a project's brand: the status path and a decision,
// at the phone and once from `md` up (§5).
for (const [name, route] of [
  ["phone-status-overview-steps", "phone-status-overview?state=steps&brand=clinic"],
  ["phone-task-form-decision", "phone-task-form?state=decision&brand=clinic"],
]) {
  test(name, async ({ page }, testInfo) => {
    test.skip(!["phone", "laptop14"].includes(testInfo.project.name), "the phone, and the layout from md up once");
    await page.goto(`/#/phone/${route}`);
    await page.waitForSelector('[data-slot="phone-shell"] h1');
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${name}.png`);
  });
}

// list-with-detail's bulk / summary state (v4.7): the "Production budget" demo
// sits below the fold of the page shot above, so it gets its own viewport shot,
// scrolled to the section: the bulk band in place of the toolbar, the pinned
// summary band, the checkbox column with two ticked rows.
test("list-with-detail-bulk-summary", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
  await page.goto("/#/a/list-with-detail");
  await page.waitForSelector(".db-content-column h1");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Production budget", exact: true }) });
  await section.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await expect(page).toHaveScreenshot("list-with-detail-bulk-summary.png");
});

// phone-document-view's open document (the action bar with Share/Download), the states the list shot never shows.
test("phone-phone-document-view-open", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone surface: the phone device only");
  await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
  await page.goto("/#/phone/phone-document-view?state=open");
  await page.waitForSelector('[data-slot="phone-frame-action-bar"]');
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("phone-document-view-open.png");
});

// phone-document-view's upload form and status badges (viewport capture, like the other phone shots).
test("phone-phone-document-view-upload", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone surface: the phone device only");
  await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
  await page.goto("/#/phone/phone-document-view?state=upload");
  await page.waitForSelector('[data-slot="phone-document-upload"]');
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("phone-document-view-upload.png");
});

// The page lead (ADR-0020 §2) on the two archetypes that have it.
for (const slug of ["grouped-list", "detail-overview"]) {
  test(`${slug}-lead`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
    await page.goto(`/#/a/${slug}?variant=lead`);
    await page.waitForSelector('[data-slot="page-lead"]');
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${slug}-lead.png`);
  });
}
