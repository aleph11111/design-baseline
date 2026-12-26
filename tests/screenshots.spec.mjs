// One baseline per kind:page archetype per device, and one per kind:phone-page archetype at phone only (playwright.config.mjs).
import fs from "node:fs";
import { expect, test } from "@playwright/test";

const manifest = JSON.parse(fs.readFileSync(new URL("../docs/archetypes/MANIFEST.json", import.meta.url), "utf8"));

// Opens `route`, waits until it has settled and compares the viewport with the baseline `name`.
// The demos derive "today" from the clock, so it is pinned to keep baselines from moving daily.
async function shot(page, route, ready, name, { pin = true, prepare } = {}) {
  if (pin) await page.clock.setFixedTime(new Date("2026-10-29T10:00:00Z"));
  await page.goto(route);
  await page.waitForSelector(ready);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await prepare?.();
  await expect(page).toHaveScreenshot(name);
}

for (const { slug } of manifest.archetypes.filter((a) => a.kind === "page")) {
  test(slug, async ({ page }) => {
    await shot(page, `/#/a/${slug}`, ".db-content-column h1", `${slug}.png`);
  });
}

// Phone-surface pages (ADR-0019): phone device only, on the phone route inside PhoneShell.
// One baseline per phone-page MANIFEST entry (phone-detail-stack.png, phone-thread.png, ...).
for (const { slug } of manifest.archetypes.filter((a) => a.kind === "phone-page")) {
  test(slug, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "phone", "phone-page archetypes are baselined at phone only");
    await shot(page, `/#/phone/${slug}`, '[data-slot="phone-shell"] h1', `${slug}.png`);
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
    await shot(page, `/#/phone/${route}`, '[data-slot="phone-shell"] h1', `${name}.png`, { pin: false });
  });
}

// list-with-detail's bulk / summary state (v4.7): the "Production budget" demo
// sits below the fold of the page shot above, so it gets its own viewport shot,
// scrolled to the section: the bulk band in place of the toolbar, the pinned
// summary band, the checkbox column with two ticked rows.
test("list-with-detail-bulk-summary", async ({ page }) => {
  const scrollToBudget = async () => {
    const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Production budget", exact: true }) });
    await section.evaluate((el) => el.scrollIntoView({ block: "start" }));
  };
  await shot(page, "/#/a/list-with-detail", ".db-content-column h1", "list-with-detail-bulk-summary.png", { prepare: scrollToBudget });
});

// phone-document-view's open document (the action bar with Share/Download), the states the list shot never shows.
test("phone-phone-document-view-open", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone surface: the phone device only");
  await shot(page, "/#/phone/phone-document-view?state=open", '[data-slot="phone-frame-action-bar"]', "phone-document-view-open.png");
});

// phone-document-view's upload form and status badges (viewport capture, like the other phone shots).
test("phone-phone-document-view-upload", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone surface: the phone device only");
  await shot(page, "/#/phone/phone-document-view?state=upload", '[data-slot="phone-document-upload"]', "phone-document-view-upload.png");
});

// The page lead (ADR-0020 §2) on the two archetypes that have it.
for (const slug of ["grouped-list", "detail-overview"]) {
  test(`${slug}-lead`, async ({ page }) => {
    await shot(page, `/#/a/${slug}?variant=lead`, '[data-slot="page-lead"]', `${slug}-lead.png`);
  });
}
