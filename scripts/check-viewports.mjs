// Real-browser check of every `kind: page` archetype at the devices
// (desk27 / laptop14 / tablet / phone, src/testing/devices.mjs; docs/STYLE.md
// "The devices"), plus every page at the real laptop-window widthSweep
// (invariants only). Asserts layout invariants that need no image baseline, keeps
// AppShell's wide-desk column steps (ADR-0007 amendment 2026-09-29; this
// absorbed check-desk-width.mjs), and writes a contact sheet of every page at
// the devices for operator review.
// Every `kind: phone-page` archetype runs strictly at the phone device, and its
// layout from `md` up at 768, 1280 and 1920px (ADR-0019, amended by ADR-0020 §5).
// Run: npm run check:viewports  (builds gallery-dist first, uses local Chrome).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, serveDir, launchChrome } from "./lib/serve-gallery.mjs";
import { devices, widthSweep, laptop14Window } from "../src/testing/devices.mjs";
import { checkPageInvariants } from "../src/testing/invariants.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "gallery-dist");
const OUT = path.join(ROOT, "viewport-report");
const PAGES = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/archetypes/MANIFEST.json"), "utf8"))
  .archetypes.filter((a) => a.kind === "page")
  .map((a) => a.slug);
// Phone-surface pages (ADR-0019): `kind: "phone-page"` entries plus PhoneFrame's own
// two viewport-mode demos, checked at the phone device, strict (no gaps), on
// the gallery's phone route (`#/phone/<slug>`, inside PhoneShell, outside AppShell).
const PHONE_ARCHETYPES = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/archetypes/MANIFEST.json"), "utf8"))
  .archetypes.filter((a) => a.kind === "phone-page")
  .map((a) => a.slug);
// The standard phone-demo state vocabulary (docs/archetypes/README.md): every phone-page archetype is swept at each.
const PHONE_STD_STATES = ["loading", "empty", "error"];
const PHONE_PAGES = [
  ...PHONE_ARCHETYPES,
  // Every phone archetype's standard states, through the same strict loop as the default route.
  ...PHONE_ARCHETYPES.flatMap((slug) => PHONE_STD_STATES.map((state) => `${slug}?state=${state}`)),
  "phone-frame",
  "phone-frame-owned",
  "phone-lookup-list?nav=full",
  // A phone archetype's non-default demo states (`?state=` on the demo route), checked like the page.
  ...["open", "open-loading", "open-error", "list-error", "upload", "upload-pending", "readonly"].map((state) => `phone-document-view?state=${state}`),
];
// Content-column width per desktop device (ADR-0007 amendment); full-bleed
// pages have no max-width instead.
const COLUMN = { laptop14: 1144, desk27: 1680 };
// The full-bleed archetypes, a closed set (ADR-0007 §1, STYLE.md "Spacing &
// rhythm"). Pinned by name: a shell that loses its marker would otherwise pass
// as a plain column.
const FULL_BLEED = ["matrix-grid", "list-with-detail", "kanban-board", "calendar", "statement-with-filters", "editable-table"];
// Document-column archetypes (ADR-0015): the column holds at --db-document-max
// on every desktop device — the wide-desk steps never widen it.
const DOCUMENT_COLUMN = ["transaction-document"];
const columnFor = (slug, name) => (DOCUMENT_COLUMN.includes(slug) && name in COLUMN ? 896 : COLUMN[name]);
// The steps between the triad's two desktop widths, measured on form-page.
const STEPS = [
  { label: "1903 (1920 minus scrollbar)", width: 1903, want: 1440 },
  { label: "1920 sidebar collapsed", width: 1920, want: 1440, collapse: true },
];
// Invariant codes that fail donor-wide for a known, ticketed reason
// (code → ticket slug). Each still runs and prints on every run and in the
// contact sheet, as a warning naming its ticket; delete the entry when the
// ticket ships so the invariant fails again.
const KNOWN_GAPS = {};
// Sweep findings with a ticket, keyed `<slug>@<width>:<code>` → ticket slug.
// Per page and width, so a sweep gap never downgrades a code at the triad.
const SWEEP_GAPS = {};
// Page-scoped findings with a ticket, keyed slug → { code: ticket slug }, at
// every width of that page only (triad, sweep, variants) — never donor-wide,
// so the same code still fails on every other page.
const PAGE_GAPS = {};
const pageGaps = (slug) => PAGE_GAPS[slug] ?? {};
const sweepGaps = (slug, w) => {
  const prefix = `${slug}@${w}:`;
  return Object.fromEntries(Object.entries(SWEEP_GAPS).filter(([k]) => k.startsWith(prefix)).map(([k, t]) => [k.slice(prefix.length), t]));
};

const gallery = await serveDir(DIST);
const base = `${gallery.url}/#/a/`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const browser = await launchChrome();
// transaction-document's eight demo documents (demo selector option → contact-sheet slug). "Shipped, no scan"
// is the realistic 2-line warning-state order the Total-row fold is measured at the 1133px laptop window.
// It is not a strip option — the default view (and its pixel baseline) is the strip's four options — so it
// loads from the page hash (`#/a/transaction-document?variant=shipped`; the gallery's HashRouter keeps it
// there) and the loop navigates by URL instead of clicking the strip.
const TD_VARIANTS = [["Sales order", "transaction-document-order"], ["Shipped, no scan", "transaction-document-shipped", "?variant=shipped"], ["Offer", "transaction-document-offer"], ["Purchase order", "transaction-document-purchase"], ["Compact locks", "transaction-document-compact"], ["Worst-case title", "transaction-document-worst-title", "?variant=worst-title"], ["Locked line, Start picking", "transaction-document-locked-start", "?variant=locked-start"], ["Large amounts", "transaction-document-large-amounts", "?variant=large-amounts"]];
const failures = [];
// statement-with-filters' figure-width worst case (`?variant=federation`): 13 columns of 7-digit
// figures with decimals and accounting negatives. `figureOverflow` (invariants) must hold — no
// figure paints over its neighbour; the label column yields first, then the table scrolls.
// `?variant=rolling`: the same over a rolling thirteen months plus Change — 14 figure columns.
const SWF_VARIANTS = [["Federation", "statement-with-filters-federation", "?variant=federation", 13], ["Rolling 13 months", "statement-with-filters-rolling", "?variant=rolling", 14]];
// The focused button's rendered ring against the surface it sits on (the nearest filled ancestor).
const readRing = (page) => page.evaluate(() => {
  const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const lum = (color) => {
    cx.fillStyle = color;
    cx.fillRect(0, 0, 1, 1);
    return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3)
      .map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, k) => sum + v * [0.2126, 0.7152, 0.0722][k], 0);
  };
  const button = document.activeElement;
  // The ring is the box shadow with the largest spread (the offset gap has a smaller one).
  const shadows = getComputedStyle(button).boxShadow.split(/,(?![^(]*\))/).map((v) => ({ color: v.match(/[a-z]+\([^)]*\)/)?.[0], spread: parseFloat(v.match(/(-?[\d.]+)px\s*(?:inset)?\s*$/)?.[1] ?? "0") }));
  const outer = shadows.sort((a, b) => b.spread - a.spread)[0];
  if (!button.matches(":focus-visible") || !outer?.color || outer.spread <= 0) return { ratio: 0, color: "no ring" };
  let surface = button.parentElement;
  while (/^rgba\(.*, 0\)$/.test(getComputedStyle(surface).backgroundColor)) surface = surface.parentElement;
  const [hi, lo] = [lum(getComputedStyle(surface).backgroundColor), lum(outer.color)].sort((a, b) => b - a);
  return { ratio: (hi + 0.05) / (lo + 0.05), color: outer.color };
});

// The header's own layouts (line, path beside its text, the nav above a decision, a full nav with long labels) in a project's brand.
const WIDE_BRANDED = ["phone-status-overview?state=steps", "phone-task-form?state=decision", "phone-detail-stack?state=line", "phone-lookup-list?nav=full"]
  .flatMap((route) => ["light", "dark"].map((theme) => ({ slug: `${route}&brand=clinic`, theme })));
const total = PAGES.length * (Object.keys(devices).length + widthSweep.length) + STEPS.length + 1 + 1 + 3 * Object.keys(devices).length + TD_VARIANTS.length * (Object.keys(devices).length + widthSweep.length) + SWF_VARIANTS.length * (Object.keys(devices).length + widthSweep.length) + Object.keys(devices).length + 2 + Object.keys(devices).length + widthSweep.length + PHONE_PAGES.length + 1 + 1 + widthSweep.length + 2 * 2 + 2 * (Object.keys(devices).length + widthSweep.length) + 2 + 2 * 3 + PHONE_PAGES.length + WIDE_BRANDED.length; // + the toolbar-band xl collapse at the tablet device and the sweep widths + the phone-surface pages at phone + + the detail-overview worst-title demo (h1 + nested h2) at the triad and sweep widths + the container-query layout cases + the print-media check + analytics-dashboard edit mode + matrix-grid inspector + matrix-grid workbench + transaction-document variants + statement-with-filters variants + grouped-list work queue + the optional brand roles on both surfaces in both themes + the page lead on its two archetypes + the progress path at the phone in both themes + the branded phone header in both themes + the phone-surface pages from md up, and its header layouts branded in both themes
let n = 0;
const report = (label, { failures: bad, knownGaps: warn }) => {
  n++;
  const lines = [...bad, ...warn];
  console.log(`[${new Date().toTimeString().slice(0, 8)}] ${n}/${total} ${bad.length ? "FAIL" : warn.length ? "warn" : "ok  "} ${label}${lines.length ? `\n      - ${lines.join("\n      - ")}` : ""}`);
  if (bad.length) failures.push(label);
};
const fail = (message) => ({ failures: [message], knownGaps: [] });
console.log(`viewports check: ${PAGES.length} pages x (${Object.keys(devices).length} devices + ${widthSweep.length} sweep widths ${widthSweep.map((d) => d.viewport.width).join("/")}) + ${STEPS.length} column steps against ${DIST} (Chrome: ${CHROME})`);

const open = async (slug, device, query = "") => {
  const ctx = await browser.newContext(device);
  const page = await ctx.newPage();
  await page.goto(base + slug + query); // query lands in the hash (HashRouter): `#/a/slug?variant=…`
  await page.waitForSelector(".db-content-column");
  // demos are lazy chunks: wait for the page's own h1 inside the content column
  await page.waitForSelector(".db-content-column h1", { timeout: 10000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300); // useIsMobile and container queries settle
  return { ctx, page };
};

const shots = [];
for (const slug of PAGES) {
  for (const [name, device] of Object.entries(devices)) {
    const label = `${slug} @ ${name}`;
    let ctx;
    try {
      let page;
      ({ ctx, page } = await open(slug, device));
      const result = await checkPageInvariants(page, device, { knownGaps: { ...KNOWN_GAPS, ...pageGaps(slug) }, column: columnFor(slug, name), fullBleed: FULL_BLEED.includes(slug) });
      const file = `${slug}--${name}.jpg`;
      await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
      shots.push({ slug, name, file, problems: [...result.failures, ...result.knownGaps] });
      report(label, result);
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

// Real laptop-window widths (widthSweep, 1133 = laptop14Window): invariants
// only — no column check, no screenshot, no contact-sheet entry.
for (const slug of PAGES) {
  for (const device of widthSweep) {
    const w = device.viewport.width;
    const label = `${slug} @ sweep ${w}`;
    let ctx;
    try {
      let page;
      ({ ctx, page } = await open(slug, device));
      report(label, await checkPageInvariants(page, device, { knownGaps: { ...pageGaps(slug), ...sweepGaps(slug, w) }, fullBleed: FULL_BLEED.includes(slug) }));
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

// ToolbarBand collapses its filters into the sheet below `xl` (1280px) and
// keeps them inline at xl: the page-frame demo's four-field band (the audit-log shape) at tablet + the sweep.
for (const device of [devices.tablet, ...widthSweep]) {
  const w = device.viewport.width;
  let ctx;
  try {
    let page;
    await (async () => {
      ctx = await browser.newContext(device);
      page = await ctx.newPage();
      await page.goto(`${gallery.url}/#/l/page-frame`);
      await page.waitForSelector("[data-testid=four-field-band] [data-toolbar-band]");
      await page.waitForTimeout(300);
    })();
    const { inline, trigger } = await page.evaluate(() => {
      const vis = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      const band = [...document.querySelectorAll("[data-testid=four-field-band] [data-toolbar-band]")].find(vis);
      return {
        inline: band ? [...band.querySelectorAll("[data-joined-label]")].filter(vis).length : -1,
        trigger: band ? [...band.querySelectorAll("button")].some((b) => vis(b) && /^Filter/.test(b.textContent.trim())) : false,
      };
    });
    const bad = [];
    if (inline < 0) bad.push("no toolbar band");
    else if (w < 1280 && (inline > 0 || !trigger)) bad.push(`below xl: ${inline} inline joined-label field(s), Filter trigger ${trigger ? "present" : "missing"} — want all in the sheet`);
    else if (w >= 1280 && inline !== 4) bad.push(`at xl: ${inline} inline joined-label field(s), want 4 — the band must not collapse`);
    report(`toolbar band xl collapse @ ${w}`, { failures: bad, knownGaps: [] });
  } catch (e) {
    report(`toolbar band xl collapse @ ${w}`, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

for (const s of STEPS) {
  const label = `form-page column @ ${s.label}`;
  const page = await browser.newPage({ viewport: { width: s.width, height: 900 } });
  try {
    await page.goto(base + "form-page");
    await page.waitForSelector(".db-content-column h1", { timeout: 10000 });
    if (s.collapse) {
      await page.keyboard.press("Control+b");
      // fail loudly if the toggle didn't collapse, or 1920 would be measured expanded
      await page.waitForSelector('[data-state="collapsed"]', { timeout: 5000 });
      await page.waitForTimeout(400); // sidebar width transition
    }
    const w = await page.$eval(".db-content-column", (el) => Math.round(el.getBoundingClientRect().width));
    report(label, w === s.want ? { failures: [], knownGaps: [] } : fail(`column: ${w}px, want ${s.want}px`));
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await page.close();
  }
}

// collapsed icon rail under touch density (tablet): the rail's menu buttons keep the 44pt tap target
{
  const label = "form-page @ tablet, sidebar collapsed (44pt rail)";
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("form-page", devices.tablet));
    await page.keyboard.press("Control+b");
    await page.waitForSelector('[data-state="collapsed"]', { timeout: 5000 });
    await page.waitForTimeout(400); // sidebar width transition
    const result = await checkPageInvariants(page, devices.tablet, { knownGaps: KNOWN_GAPS, column: columnFor("form-page", "tablet") });
    // every interactive control in the rail (menu buttons, the `aboveNav` switcher, anything else), and each must fit inside the rail
    const small = await page.$$eval('[data-sidebar="sidebar"] :is(a[href], button, [role="button"])', (els) => els.filter((el) => el.getClientRects().length).map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width < 44 || r.height < 44).map(({ el, r }) => `${el.getAttribute("data-sidebar") ?? el.tagName.toLowerCase()} ${Math.round(r.width)}x${Math.round(r.height)}`));
    if (small.length) result.failures.push(`collapsed rail: controls under 44pt (${small.join(", ")})`);
    const overflow = await page.$$eval('[data-sidebar="menu-button"]', (els) => { const rail = els[0]?.closest('[data-sidebar="sidebar"]')?.getBoundingClientRect(); return rail ? els.filter((el) => el.getBoundingClientRect().right > rail.right).length : 0; });
    if (overflow) result.failures.push(`collapsed rail: ${overflow} menu button(s) overflow the rail width`);
    report(label, result);
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// print-statement under print media: the toolbar is hidden and the shell's
// @page rule is in the document (A4 landscape, 12mm — the default pageSize).
{
  const label = "print-statement @ print media";
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("print-statement", devices.desk27));
    await page.emulateMedia({ media: "print" });
    const got = await page.evaluate(() => {
      const toolbar = document.querySelector('[data-slot="print-toolbar"]');
      const rule = [...document.styleSheets]
        .flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } }) // cross-origin sheets throw
        .find((r) => r instanceof CSSPageRule);
      return {
        toolbar: toolbar ? getComputedStyle(toolbar).display : "missing",
        size: rule?.style.getPropertyValue("size") ?? "",
        margin: rule?.style.getPropertyValue("margin") ?? "",
      };
    });
    const bad = [];
    if (got.toolbar !== "none") bad.push(`print toolbar display ${got.toolbar}, want none`);
    if (got.size.toLowerCase() !== "a4 landscape" || got.margin !== "12mm") bad.push(`@page size "${got.size}" margin "${got.margin}", want "A4 landscape" / "12mm"`);
    report(label, { failures: bad, knownGaps: [] });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// analytics-dashboard in edit mode (ADR-0011): the same invariants at the
// device triad once "Edit layout" has swapped in the edit controls.
for (const [name, device] of Object.entries(devices)) {
  const label = `analytics-dashboard edit mode @ ${name}`;
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("analytics-dashboard", device));
    await page.getByRole("button", { name: "Edit layout" }).click();
    await page.waitForSelector('[data-slot="dashboard-widget-edit"]', { timeout: 5000 });
    await page.waitForTimeout(300);
    const result = await checkPageInvariants(page, device, { knownGaps: KNOWN_GAPS, column: COLUMN[name], fullBleed: false });
    const file = `analytics-dashboard-edit--${name}.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
    shots.push({ slug: "analytics-dashboard-edit", name, file, problems: [...result.failures, ...result.knownGaps] });
    report(label, result);
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// Container-query layout (viewport-breakpoints-container-query-audit): inside
// AppShell the column is narrower than the viewport. At the 1133px laptop
// window the content column is ~780px — below @4xl (896px) — so the KPI strip
// and the widget grid keep their narrow layout; on laptop14 (wide column) they
// show the wide one. The paired-period split keys on its own card/container
// width too (dashboard-period-pair-container-query): a pair card narrower than
// @4xl (896px) stays a stacked month-over-YTD even on a wide viewport; in the
// wide column (cards ~1104–1640px) it splits at @4xl. The edit-mode assignment
// list (dashboard-assignment-list-container-query) steps with the widget grid
// off the LIST's own @container — 1 col while its box is under @4xl (896px), 3
// from @5xl (1024px); the box is the page column minus the card's padding+2·1px
// border, so ~738px in the 1133 window's ~780px column, ~1102px in laptop14's.
const CQ_CASES = [
  { name: "sweep 1133 (~780px column)", device: widthSweep.find((d) => d.viewport.width === 1133), strip: 1, grid: 1, pair: 1, build: 1, rail: false, pane: "none", assign: 1 },
  { name: "laptop14 (wide column)", device: devices.laptop14, strip: 4, grid: 3, pair: 2, build: 3, rail: true, pane: "block", assign: 3 },
];
for (const c of CQ_CASES) {
  const label = `container-query layout @ ${c.name}`;
  let ctx, st, lwd;
  try {
    let page;
    ({ ctx, page } = await open("analytics-dashboard", c.device));
    const cols = (sel) => page.$eval(sel, (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    const bad = [];
    const strip = await cols('[class*="@4xl:divide-x"]');
    const grid = await cols('[class*="@4xl:grid-cols-2"]');
    if (strip !== c.strip) bad.push(`KPI strip has ${strip} column(s), want ${c.strip}`);
    if (grid !== c.grid) bad.push(`widget grid has ${grid} column(s), want ${c.grid}`);
    // the paired-period split keys on ITS card's width (the @container -my-4 wrapper carries
    // both the gutter-cancel and the container the split queries), so a pair card narrower than
    // @4xl (896px) stacks month over YTD even on a wide viewport. Select via that wrapper's
    // split grid: it is the only @container that also carries the -my-4 gutter-cancel.
    const pair = await page.$eval('[class*="@container"][class*="-my-4"]', (wrap) => getComputedStyle(wrap.firstElementChild).gridTemplateColumns.split(" ").length);
    if (pair !== c.pair) bad.push(`period-pair split has ${pair} column(s), want ${c.pair}`);
    // the edit-mode assignment list keys its columns on the LIST's own @container (its own
    // `data-slot` box — the widget grid carries the SAME @4xl/@5xl classes, so a shared
    // class selector would measure the grid, not the list), not the viewport: 1 col while
    // its box is under @4xl (896px), 2/3 from there like the widget grid.
    await page.getByRole("button", { name: "Edit layout" }).click();
    await page.waitForSelector('[data-slot="dashboard-widget-edit"]', { timeout: 5000 });
    const assign = await cols('[data-slot="dashboard-assignment-list"]');
    if (assign !== c.assign) bad.push(`assignment list has ${assign} column(s), want ${c.assign}`);
    // detail-overview: the 300px rail stacks label over value at every width.
    await page.goto(base + "detail-overview");
    await page.waitForSelector('[class*="@sm:flex-row"]', { timeout: 10000 });
    // every row follows ITS list's width: a list under 384px (@sm; the 300px rail) stacks, a wider one is a row.
    const rows = await page.$$eval('[class*="@sm:flex-row"]', (els) =>
      els.map((el) => ({ w: Math.round(el.closest('[class*="@container"]').getBoundingClientRect().width), dir: getComputedStyle(el).flexDirection })));
    const wrong = rows.filter((r) => (r.w < 384) !== (r.dir === "column"));
    if (wrong.length) bad.push(`detail-overview key-value rows ignore their list width: ${JSON.stringify(wrong.slice(0, 3))}`);
    // the 300px rail only exists in a wide column (>= @4xl); in the narrow one the summary is full width and its rows sit side by side
    if (c.rail && !rows.some((r) => r.w < 384 && r.dir === "column")) bad.push("detail-overview: no stacked row found in the 300px rail");
    if (!c.rail && rows.some((r) => r.w < 384)) bad.push("detail-overview: a rail-width list in the narrow column");
    // structure-builder: tree/palette split collapses in the narrow column.
    await page.goto(base + "structure-builder");
    await page.waitForSelector('[class*="@4xl:grid-cols-3"]', { timeout: 10000 });
    const build = await cols('[class*="@4xl:grid-cols-3"]');
    if (build !== c.build) bad.push(`structure-builder split has ${build} column(s), want ${c.build}`);
    // settings-table: the edit pane is a container query and the shell renders `editDialog` exactly
    // while the pane is absent: a row click never finds both surfaces, or neither.
    st = await open("settings-table", c.device);
    const surfaces = async (root, want, where) => {
      await root.locator('[data-slot="settings-table-pane"]').waitFor({ state: "attached", timeout: 10000 });
      const pane = await root.locator('[data-slot="settings-table-pane"]').evaluate((el) => getComputedStyle(el).display);
      if (pane !== want) bad.push(`settings-table edit pane (${where}) display is "${pane}", want "${want}"`);
      await root.getByText("Delivery note", { exact: true }).click();
      const dialog = st.page.getByRole("dialog");
      if (want === "none") {
        await dialog.waitFor({ timeout: 3000 }).catch(() => bad.push(`settings-table (${where}): pane absent but a row click opened no dialog`));
        await st.page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached", timeout: 3000 });
      } else {
        await st.page.waitForTimeout(300);
        if (await dialog.count()) bad.push(`settings-table (${where}): pane shows but a row click opened the dialog`);
      }
    };
    const bodies = st.page.locator('[data-slot="settings-table-body"]');
    const split = bodies.filter({ has: st.page.locator('[data-slot="settings-table-pane"]') });
    await surfaces(split.first(), c.pane, "full column");
    // the ~780px column on the same viewport: always the dialog
    await surfaces(st.page.locator('[data-demo="settings-narrow-column"]'), "none", "780px column");
    // `hideBelow: "md"` follows the table's width (>= 896px shows the column), on both table shells
    const tier = async (root, where) => {
      // the first table that is laid out (a demo may keep others in a closed tab / overlay)
      const { w, display } = await root.locator('th[class*="@4xl:table-cell"]').evaluateAll((els) => els
        .map((el) => ({ w: el.closest('[class*="@container"]').getBoundingClientRect().width, display: getComputedStyle(el).display }))
        .find((m) => m.w > 0) ?? { w: 0, display: "missing" });
      if ((w >= 896) !== (display !== "none")) bad.push(`${where}: hideBelow md column is "${display}" in a ${Math.round(w)}px table`);
      if ((w >= 896) !== (c.pane === "block")) bad.push(`${where}: expected a ${c.pane === "block" ? "wide" : "narrow"} table, got ${Math.round(w)}px`);
    };
    await tier(st.page, "settings-table");
    lwd = await open("list-with-detail", c.device);
    await lwd.page.waitForSelector('th[class*="@4xl:table-cell"]', { state: "attached", timeout: 10000 });
    await tier(lwd.page, "list-with-detail");
    report(label, { failures: bad, knownGaps: [] });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await st?.ctx.close();
    await lwd?.ctx.close();
    await ctx?.close();
  }
}

// matrix-grid's inspector (contract Layer 6 "Inspector slot", ADR-0018): the
// standard edge overlay over a dimmed backdrop on every device, with
// list-with-detail's geometry (ADR-0010: floor 28rem, ceiling 100vw - 4rem,
// full-screen on phone); the grid keeps its closed width and is inert behind
// the backdrop; nothing inside the panel scrolls sideways.
for (const [name, device] of Object.entries(devices)) {
  const label = `matrix-grid inspector @ ${name}`;
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("matrix-grid", device));
    await page.getByRole("radio", { name: "inspector" }).click();
    const gridClosed = await page.locator('[data-slot="matrix-scroll"]').boundingBox();
    await page.locator("td[data-filled]").first().click();
    const dock = page.locator('[data-slot="matrix-inspector"]');
    await dock.waitFor({ timeout: 5000 });
    await dock.getByRole("button", { name: "Monthly attendance" }).click();
    await page.waitForTimeout(600); // sheet slide-in / collapsible settle
    const result = await checkPageInvariants(page, device, { knownGaps: KNOWN_GAPS, column: COLUMN[name], fullBleed: true });
    // the overlay is modal, so the page's nav is aria-hidden behind it by design
    const bad = result.failures.filter((f) => !(name === "phone" && f.startsWith("phoneNav:")));
    const box = await dock.boundingBox();
    const W = device.viewport.width;
    if (!(await page.locator("[data-state=open][class*='bg-black']").count())) bad.push("inspector: no dimmed backdrop");
    if (Math.abs(box.x + box.width - W) > 1) bad.push(`inspector: right edge at ${box.x + box.width}px, want the viewport edge ${W}px`);
    if (name === "phone") {
      if (Math.abs(box.width - W) > 1) bad.push(`inspector: ${box.width}px wide on phone, want full-screen ${W}px`);
    } else {
      const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
      if (box.width < 28 * rem - 1 || box.width > W - 4 * rem + 1)
        bad.push(`inspector: ${box.width}px wide, want ${28 * rem}..${W - 4 * rem}px (list-with-detail geometry)`);
      const gridOpen = await page.locator('[data-slot="matrix-scroll"]').boundingBox();
      if (Math.abs(gridOpen.width - gridClosed.width) > 1)
        bad.push(`inspector: grid ${gridClosed.width}px wide closed, ${gridOpen.width}px open — it must not narrow`);
      // the grid is inert: a point on a grid cell left of the overlay hits the backdrop
      const cell = await page.locator("tbody tr:nth-child(3) td").first().boundingBox();
      const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("td"), [cell.x + 4, cell.y + 4]);
      if (cell.x + 4 < box.x && hit) bad.push("inspector: a grid cell is still clickable behind the backdrop");
    }
    const wide = await dock.evaluate((root) =>
      [root, ...root.querySelectorAll("*")]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible")
        .map((el) => `<${el.tagName.toLowerCase()}> ${el.scrollWidth}>${el.clientWidth}`),
    );
    for (const w of wide) bad.push(`inspector: scrolls sideways ${w}`);
    const file = `matrix-grid-inspector--${name}.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
    shots.push({ slug: "matrix-grid-inspector", name, file, problems: [...bad, ...result.knownGaps] });
    report(label, { failures: bad, knownGaps: result.knownGaps });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// matrix-grid workbench (ADR-0013, contract Layer 5 "Workbench satellites"):
// with the inspector overlay open (ADR-0018), the read-only preview matrix in `body` and the
// `dock` summary stay rendered and on-screen, and the page never scrolls
// sideways (checkPageInvariants).
for (const [name, device] of Object.entries(devices)) {
  const label = `matrix-grid workbench @ ${name}`;
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("matrix-grid", device));
    await page.getByRole("radio", { name: "workbench" }).click();
    await page.locator("td[data-filled]").first().click();
    await page.locator('[data-slot="matrix-inspector"]').waitFor({ timeout: 5000 });
    await page.waitForTimeout(400); // sheet slide-in
    const result = await checkPageInvariants(page, device, { knownGaps: KNOWN_GAPS, column: COLUMN[name], fullBleed: true });
    // phone: the overlay is modal, so the page's nav is aria-hidden behind it by design
    const bad = result.failures.filter((f) => !(name === "phone" && f.startsWith("phoneNav:")));
    const W = device.viewport.width;
    for (const slot of ["matrix-body", "matrix-dock"]) {
      const box = await page.locator(`[data-slot="${slot}"]`).boundingBox();
      if (!box || box.width < 1) bad.push(`workbench: ${slot} not rendered`);
      else if (box.x < 0 || box.x + box.width > W + 1) bad.push(`workbench: ${slot} spans ${box.x}..${box.x + box.width}, viewport ${W}`);
    }
    const file = `matrix-grid-workbench--${name}.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css", fullPage: true });
    shots.push({ slug: "matrix-grid-workbench", name, file, problems: [...bad, ...result.knownGaps] });
    report(label, { failures: bad, knownGaps: result.knownGaps });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// transaction-document (contract "Acceptance gate"): each of the three demo
// documents at the triad and the sweep widths — the ledger never scrolls
// sideways, the long title is clamped to two lines with its full text in the tooltip, and on phone the nextStep primary
// stays in the viewport while the page scrolls.
// The 1133×739 (laptop14Window) Total-row fold assertion must actually run; the
// post-loop guard after this block fails the check if no device with that exact
// viewport was measured (widthSweep losing its 1133×739 entry must not pass).
let foldMeasured = false;
for (const [radio, shot, query] of TD_VARIANTS) {
  for (const [name, device] of [...Object.entries(devices), ...widthSweep.map((d) => [`sweep ${d.viewport.width}`, d])]) {
    const label = `transaction-document ${radio} @ ${name}`;
    let ctx;
    try {
      let page;
      ({ ctx, page } = await open("transaction-document", device, query));
      if (!query) await page.getByRole("radio", { name: radio }).click(); // the shipped variant loads from the URL hash, not the strip
      await page.waitForTimeout(300); // ledger ResizeObserver settles
      const triad = name in devices;
      // Sweep-width passes honor the per-width sweep gaps (a variant's sweep is
      // a sweep finding too); the triad passes take donor-wide KNOWN_GAPS plus the
      // page's own PAGE_GAPS, so only the named sweep width softens beyond those.
      const knownGaps = { ...KNOWN_GAPS, ...pageGaps("transaction-document"), ...(triad ? {} : sweepGaps("transaction-document", device.viewport.width)) };
      const result = await checkPageInvariants(page, device, { knownGaps, column: triad ? columnFor("transaction-document", name) : undefined, fullBleed: false });
      const bad = [...result.failures];
      const wide = await page.$$eval('[data-slot="td-ledger"], [data-slot="td-ledger"] *', (els) =>
        els.filter((el) => ["auto", "scroll"].includes(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1).map((el) => `<${el.tagName.toLowerCase()}> ${el.scrollWidth}>${el.clientWidth}`));
      for (const w of wide) bad.push(`ledger: scrolls sideways ${w}`);
      // identity.progress: one line at laptop-window widths and wider (the header actions no longer squeeze it); a phone may wrap
      if (["laptop14", "desk27", "sweep 1133", "sweep 1280"].includes(name)) {
        const prog = await page.$eval('[data-slot="td-progress"]', (ol) => ({ h: ol.getBoundingClientRect().height, li: ol.querySelector("li").getBoundingClientRect().height })).catch(() => null);
        if (!prog && radio === "Sales order") bad.push("progress: the sales order demo has no progress line to measure");
        if (prog && prog.h > prog.li + 2) bad.push(`progress: wraps to several lines (${Math.round(prog.h)}px, one line is ${Math.round(prog.li)}px)`);
      }
      // The realistic 2-line warning-state order (contract "Acceptance gate"): its ledger Total
      // row ends at most 739px down at the 1133x739 laptop window (the consumer's
      // /orders/:id shipped-no-scan case). The document column is fixed at 896px on every
      // desktop device, so the height is the same at laptop14; 739 is the fold that fails.
      if (radio === "Shipped, no scan") {
        const totalBottom = await page.$eval('[data-slot="td-ledger"] tfoot tr', (el) => Math.round(el.getBoundingClientRect().bottom + window.scrollY));
        // The 1133x739 laptop window is the fold the consumer's /orders/:id case
        // runs into. Keyed on the device viewport, not the label string: the
        // assertion must still fire if a sweep entry is renamed, and the guard
        // below fails the run if no device with this exact viewport ever ran.
        const isFoldWindow = device.viewport.width === laptop14Window.viewport.width && device.viewport.height === laptop14Window.viewport.height;
        if (isFoldWindow) {
          foldMeasured = true;
          console.log(`  shipped order Total row bottom @ ${device.viewport.width}x${device.viewport.height}: ${totalBottom}px (fold 739px)`);
          if (totalBottom > 739) bad.push(`shipped order: the Total row ends at ${totalBottom}px, below the ${device.viewport.height}px laptop14Window fold`);
        } else if (name === "laptop14") {
          console.log(`  shipped order Total row bottom @ ${device.viewport.width} (laptop14): ${totalBottom}px`);
        }
        // The warning next step keeps its single failed side effect inline with the shipment
        // line: a direct child of the description wrapper that also holds the
        // nextStep title. That wrapper is the only element holding the <h2>, so
        // this stays true for inline and fails if a regression re-blocks the side
        // effect into its own padded "Running alongside" block at the panel's
        // bottom (where its parent holds no <h2>), even if an unrelated
        // .space-y-1 ancestor sits somewhere higher in the tree.
        const sideInline = await page.$eval('[data-slot="td-next-step"]', (panel) => {
          const side = panel.querySelector('[data-slot="td-side-effects"]');
          return !!side && side.parentElement !== null && !!side.parentElement.querySelector(":scope > h2");
        });
        if (!sideInline) bad.push('shipped order: the failed side effect is a padded block, not inline with the shipment line');
      }
      // compact row locks vs the default sentences on the same 2-line document: the compact Total ends above the
      // laptop14 fold and at least 20px higher than with the switch off (the sentences saved)
      if (radio === "Compact locks") {
        const lockSentences = () => page.locator('[data-slot="td-ledger"] [data-slot="td-lock"]').count();
        const totalBottom = () => page.$eval('[data-slot="td-ledger"] tfoot', (el) => Math.round(el.getBoundingClientRect().bottom + window.scrollY));
        if (await lockSentences()) bad.push("ledger: lock sentences or a column-lock note row, want compact lock icons");
        // one line per locked cell: the lock sits inline left of the figure, so the locked cell is one text line (stacked it was two)
        const rowH = await page.$$eval('[data-slot="td-ledger"] tbody tr', (trs) => trs.map((tr) => Math.round(tr.getBoundingClientRect().height)));
        const cellH = await page.$$eval('[data-slot="td-lock-compact"]', (els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
        if (name === "laptop14") console.log(`  compact locks tbody row heights @ laptop14: ${rowH.join("/")}px, locked cell lines ${cellH.join("/")}px`);
        // a locked row is as tall as its label cell alone (name + subline + padding): the lock adds no height. With a subline that is
        // 69px (stacked locks made it 77px); a single-line label row is about 56px.
        const lockAdds = await page.$$eval('[data-slot="td-ledger"] tbody tr', (trs) => trs.map((tr) => { const td = tr.firstElementChild, cs = getComputedStyle(td); const inner = [...td.children].reduce((h, c) => h + c.getBoundingClientRect().height, 0); return Math.round(tr.getBoundingClientRect().height - (inner + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom))); }));
        if (name === "laptop14" && (lockAdds.some((d) => d > 2) || rowH.some((h) => h > 72))) bad.push(`ledger: locked row ${rowH.join("/")}px is taller than its label cell (excess ${lockAdds.join("/")}px)`);
        // touch devices (phone, tablet) hold the 44pt lock trigger, so one line is 44px there
        if (cellH.some((h) => h > (device.hasTouch ? 48 : 28))) bad.push(`ledger: locked cell ${cellH.join("/")}px high, want one line`);
        const inline = await page.$$eval('[data-slot="td-lock-compact"]', (els) => els.every((el) => { const b = el.querySelector("button").getBoundingClientRect(), t = el.getBoundingClientRect(); return Math.abs((b.top + b.bottom) / 2 - (t.top + t.bottom) / 2) < 4 && b.height <= t.height + 1; }));
        if (!inline) bad.push("ledger: compact lock not inline beside its figure");
        // the column lock is a header action on the slot's title line (a lock button inside the ledger card's header), reachable by name
        const headerLock = await page.locator('[data-slot="td-ledger"] >> role=button[name=/Locked: Expected market value/]').count();
        if (!headerLock) bad.push("ledger: no column-lock icon in the ledger header");
        if (name === "laptop14") {
          const compactBottom = await totalBottom();
          await page.getByRole("switch", { name: "Compact locks" }).click();
          await page.waitForTimeout(300);
          const fullBottom = await totalBottom();
          if ((await lockSentences()) !== 3) bad.push("ledger: switch off should show the default 3 lock sentences (2 cells + the column)");
          console.log(`  compact locks Total bottom @ laptop14: ${compactBottom}px, full sentences ${fullBottom}px (fold 739px)`);
          if (compactBottom >= 734) bad.push(`ledger: Total ends at ${compactBottom}px, not above the 734px v0.51.0 value`);
          if (compactBottom > 739) bad.push(`ledger: Total ends at ${compactBottom}px, below the 739px laptop14 fold`);
          if (compactBottom > fullBottom - 20) bad.push(`ledger: compact Total ${compactBottom}px saves under 20px against the full ${fullBottom}px`);
          await page.getByRole("switch", { name: "Compact locks" }).click();
        }
      }
      // contract 1.9: at most two lines, clamped beyond; full text in the DOM and the tooltip (headingLines covers the height)
      const title = await page.$eval(".db-content-column h1", (h) => {
        const t = h.querySelector('[data-slot="td-title"]');
        return { found: !!t, clamp: t && getComputedStyle(t).webkitLineClamp, tip: t?.getAttribute("title"), text: t?.textContent };
      });
      if (!title.found) bad.push("title: no td-title span inside the h1");
      else {
        if (title.clamp !== "2") bad.push(`title: line clamp is ${title.clamp}, want 2`);
        if (!title.tip || title.tip !== title.text) bad.push("title: the tooltip does not carry the full title");
      }
      // <main> top inset is 16px on document-column pages at every width (AppShell has-[.db-document-column]:pt-4)
      const pt = await page.$eval("main", (m) => getComputedStyle(m).paddingTop);
      if (pt !== "16px") bad.push(`document column: <main> top inset ${pt}, want 16px`);
      if (name === "phone") {
        const bar = page.locator('[data-slot="td-next-step-bar"] [data-slot="td-primary"]');
        // scroll the middle of the page into view, whichever box scrolls
        await page.$eval('[data-slot="td-facts"]', (el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(300);
        const box = await bar.boundingBox();
        const H = device.viewport.height;
        if (!box) bad.push("phone: no pinned nextStep primary");
        else if (box.y < H / 2 || box.y + box.height > H + 1) bad.push(`phone: nextStep primary at ${Math.round(box.y)}..${Math.round(box.y + box.height)}px, want pinned to the bottom of ${H}px`);
        await page.$eval(".db-content-column h1", (el) => el.scrollIntoView());
      }
      if (triad) {
        const file = `${shot}--${name}.jpg`;
        await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css", fullPage: true });
        shots.push({ slug: shot, name, file, problems: [...bad, ...result.knownGaps] });
      }
      report(label, { failures: bad, knownGaps: result.knownGaps });
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}
// Fold-gate guard (acceptance criterion 1): the 1133×739 Total-row fold assertion
// must have actually run. It is keyed on the device viewport, so widthSweep losing
// its 1133×739 entry — or the "Shipped, no scan" case (loaded by URL, never through
// the strip) never being reached — fails the run instead of passing with the fold
// check silently skipped.
if (!foldMeasured) {
  failures.push("transaction-document fold gate @ laptop14Window");
  console.log(`[FAIL] transaction-document fold gate @ laptop14Window\n      - the 1133×739 laptop-window fold was never measured (widthSweep lost its 1133×739 entry or the \"Shipped, no scan\" case was skipped) — the fold gate cannot pass having compared nothing`);
}

// grouped-list work-queue variant (contract "Work-queue variant"): at the
// triad, Open rows measure 44px and archive (Completed / All) rows 38px —
// single line, so a wrapped cell would show as a taller row.
for (const [name, device] of Object.entries(devices)) {
  const label = `grouped-list work queue @ ${name}`;
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("grouped-list", device));
    await page.getByRole("radio", { name: "Work queue" }).click();
    await page.waitForSelector('[data-slot="work-queue-pipeline"]');
    const result = await checkPageInvariants(page, device, { knownGaps: KNOWN_GAPS, column: columnFor("grouped-list", name), fullBleed: false });
    const bad = [...result.failures];
    const heights = () => page.$$eval('[data-slot="work-queue-group"] tbody tr', (trs) => trs.map((tr) => Math.round(tr.getBoundingClientRect().height)));
    const expectRows = async (view, want) => {
      const got = await heights();
      if (got.length === 0) bad.push(`${view}: no rows`);
      const off = got.filter((h) => h !== want);
      if (off.length) bad.push(`${view}: rows ${[...new Set(off)].join("/")}px, want ${want}px`);
    };
    await expectRows("Open", 44);
    const file = `grouped-list-work-queue--${name}.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css", fullPage: true });
    for (const view of ["Completed", "All"]) {
      await page.getByRole("radio", { name: new RegExp(`^${view} `) }).click();
      await page.waitForTimeout(200);
      await expectRows(view, 38);
    }
    // Page-level detail (contract Layer 11): a row click in any group opens the
    // shell's one overlay — full-screen on phone, a side overlay beside the
    // stack from `sm` up — and a click in another group moves it there.
    for (const id of ["PO-2026-0146", "PO-2026-0154"]) {
      await page.getByText(id, { exact: true }).first().click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor({ timeout: 3000 }).catch(() => bad.push(`detail: clicking ${id} opened no overlay`));
      if ((await dialog.count()) !== 1) bad.push(`detail: ${await dialog.count()} overlays open for ${id}, want 1`);
      else {
        if (!(await dialog.textContent()).includes(id)) bad.push(`detail: overlay does not show ${id}`);
        const w = (await dialog.boundingBox()).width;
        const phone = device.viewport.width < 640;
        if (phone ? w < device.viewport.width - 1 : w >= device.viewport.width - 32) bad.push(`detail: overlay ${Math.round(w)}px wide at ${device.viewport.width}px, want ${phone ? "full-screen" : "a side overlay"}`);
        if (id === "PO-2026-0154") await page.screenshot({ path: path.join(OUT, `grouped-list-work-queue-detail--${name}.jpg`), type: "jpeg", quality: 70, scale: "css" });
      }
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached", timeout: 3000 }).catch(() => bad.push(`detail: overlay for ${id} did not close`));
    }
    shots.push({ slug: "grouped-list-work-queue", name, file, problems: [...bad, ...result.knownGaps] });
    report(label, { failures: bad, knownGaps: result.knownGaps });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// detail-overview `?variant=worst-title`: a long hyphenated h1 title and a NestedPageHeading h2 beside wide actions
// clusters. From `@xl` the heading row wraps the cluster beneath the title instead of squeezing a word (`titleSqueeze`).
for (const [name, device] of [...Object.entries(devices), ...widthSweep.map((d) => [`sweep ${d.viewport.width}`, d])]) {
  const label = `detail-overview worst-title @ ${name}`;
  let ctx;
  try {
    let page;
    ({ ctx, page } = await open("detail-overview", device, "?variant=worst-title"));
    await page.waitForTimeout(300);
    const triad = name in devices;
    const knownGaps = { ...KNOWN_GAPS, ...pageGaps("detail-overview"), ...(triad ? {} : sweepGaps("detail-overview", device.viewport.width)) };
    const result = await checkPageInvariants(page, device, { knownGaps, column: triad ? columnFor("detail-overview", name) : undefined, fullBleed: FULL_BLEED.includes("detail-overview") });
    const bad = [...result.failures];
    const titles = await page.$$eval('[data-slot="heading-row-title"] > h1, [data-slot="heading-row-title"] > h2', (hs) => hs.filter((h) => h.textContent.includes("PO-SUPPLIER-2026-10-000123456")).length);
    if (titles < 2) bad.push(`worst-title: want the h1 and the nested h2 rendered, found ${titles}`);
    report(label, { failures: bad, knownGaps: result.knownGaps });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// Optional brand roles (ADR-0020 §1): with a brand stylesheet that sets every role, each one reaches the
// surface it names. The colours are test values, not a palette.
const ROLE_CSS = `:root, .dark {
  --brand-canvas: rgb(1, 2, 3); --brand-chrome: rgb(4, 5, 6);
  --sidebar-muted-foreground: 0 100% 50%; --sidebar-marker: 120 100% 25%;
  --attention: 0 100% 25%; --attention-foreground: 240 100% 50%; --marker: 300 100% 25%;
  --font-display: Georgia; --radius-surface: 17px;
}`;
const ROLE_PAGES = [
  { surface: "work surface", url: "/#/a/detail-overview", device: devices.laptop14, want: {
    canvas: ["main", "backgroundColor", "rgb(1, 2, 3)"],
    headerSlot: ["div.sticky:has(> header)", "backgroundColor", "rgb(1, 2, 3)"],
    chrome: ['[data-sidebar="sidebar"]', "backgroundColor", "rgb(4, 5, 6)"],
    groupLabel: ['[data-sidebar="group-label"]', "color", "rgb(255, 0, 0)"],
    title: [".db-content-column h1", "fontFamily", "Georgia"],
    card: ['[data-slot="detail-main"] section', "borderTopLeftRadius", "17px"],
    marker: ['li[aria-current="step"] span', "borderTopColor", "rgb(128, 0, 128)"],
  } },
  { surface: "phone surface", url: "/#/phone/phone-status-overview", device: devices.phone, want: {
    canvas: ['[data-slot="phone-shell"]', "backgroundColor", "rgb(1, 2, 3)"],
    title: ['[data-slot="phone-frame-header"] h1', "fontFamily", "Georgia"],
    card: ['[data-slot="phone-status-card"]', "borderTopLeftRadius", "17px"],
    attention: ['[data-accent="true"]', "backgroundColor", "rgb(128, 0, 0)"],
    attentionInk: ['[data-accent="true"]', "color", "rgb(0, 0, 255)"],
  } },
];
for (const { surface, url, device, want } of ROLE_PAGES) {
  for (const theme of ["light", "dark"]) {
    const label = `brand roles reach the ${surface} (${theme})`;
    let ctx;
    try {
      ctx = await browser.newContext({ ...device, reducedMotion: "reduce" });
      await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await ctx.newPage();
      await page.goto(gallery.url + url);
      for (const [selector] of Object.values(want)) await page.waitForSelector(selector, { state: "attached", timeout: 10000 });
      await page.addStyleTag({ content: ROLE_CSS });
      const read = () => page.evaluate((w) => Object.entries(w).flatMap(([role, [selector, prop, value]]) => {
        const got = getComputedStyle(document.querySelector(selector))[prop];
        return got === value ? [] : [`${role}: ${selector} ${prop} is ${got}, want ${value}`];
      }), want);
      let bad = await read();
      // Colours arrive through CSS transitions; poll, a fixed wait fails on a loaded machine.
      for (let i = 0; bad.length && i < 50; i++) {
        await page.waitForTimeout(100);
        bad = await read();
      }
      report(label, { failures: bad, knownGaps: [] });
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

// The page lead (ADR-0020 §2) on both archetypes that have it: one lead, one h1 (inside the lead on
// detail-overview, above it on grouped-list).
for (const slug of ["grouped-list", "detail-overview"]) {
  for (const [name, device] of [...Object.entries(devices), ...widthSweep.map((d) => [`sweep ${d.viewport.width}`, d])]) {
    const label = `${slug} lead @ ${name}`;
    let ctx;
    try {
      let page;
      ({ ctx, page } = await open(slug, device, "?variant=lead"));
      const triad = name in devices;
      const result = await checkPageInvariants(page, device, { knownGaps: KNOWN_GAPS, column: triad ? columnFor(slug, name) : undefined, fullBleed: false });
      const bad = [...result.failures];
      const { leads, h1s, h1Inside } = await page.evaluate(() => ({
        leads: document.querySelectorAll('.db-content-column [data-slot="page-lead"]').length,
        h1s: document.querySelectorAll(".db-content-column h1").length,
        h1Inside: document.querySelectorAll('[data-slot="page-lead"] h1').length,
      }));
      const want = slug === "detail-overview" ? 1 : 0;
      if (leads !== 1 || h1s !== 1 || h1Inside !== want) bad.push(`lead: ${leads} lead(s), ${h1s} h1, ${h1Inside} inside it; want 1, 1, ${want}`);
      // The rendered focus ring of the lead's action, reached by keyboard, against the rendered fill: 3:1.
      await page.keyboard.press("Tab"); // keyboard modality, so `:focus-visible` matches
      await page.locator('[data-slot="page-lead"] button').first().focus();
      for (const dark of [false, true]) {
        await page.evaluate((on) => document.documentElement.classList.toggle("dark", on), dark);
        await page.waitForTimeout(300); // colour transitions
        const ring = await readRing(page);
        if (!(ring.ratio >= 3)) bad.push(`lead focus ring (${dark ? "dark" : "light"}): ${ring.color} is ${ring.ratio.toFixed(2)}:1 on the fill, want 3:1`);
      }
      await page.evaluate(() => { document.documentElement.classList.remove("dark"); document.activeElement.blur(); });
      await page.waitForTimeout(300);
      if (triad) {
        const file = `${slug}-lead--${name}.jpg`;
        await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
        shots.push({ slug: `${slug}-lead`, name, file, problems: [...bad, ...result.knownGaps] });
      }
      report(label, { failures: bad, knownGaps: result.knownGaps });
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

// ProgressPath (ADR-0020 §3) at the phone: every step count and the gap case fit
// without a sideways page scroll, the line opens at its current step, and both
// forms start at the right edge under dir="rtl" with their glyphs unmirrored.
for (const theme of ["light", "dark"]) {
  const label = `progress-path @ phone (${theme})`;
  let ctx;
  try {
    ctx = await browser.newContext(devices.phone);
    await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const page = await ctx.newPage();
    await page.goto(`${gallery.url}/#/l/progress-path`);
    await page.waitForSelector('[data-slot="progress-path"]', { timeout: 10000 });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    const bad = await page.evaluate(() => {
      const out = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > doc.clientWidth) out.push(`page scrolls sideways: ${doc.scrollWidth}px in ${doc.clientWidth}px`);
      const mid = (el) => { const b = el.getBoundingClientRect(); return b.left + b.width / 2; };
      const snakes = [...document.querySelectorAll('svg[data-slot="progress-path"]')];
      const lines = [...document.querySelectorAll('[data-slot="progress-path"][data-scroll-region]')];
      if (snakes.length !== 7 || lines.length !== 3) out.push(`${snakes.length} snakes and ${lines.length} lines, want 7 and 3`);
      for (const line of lines) {
        const box = line.getBoundingClientRect();
        const x = mid(line.querySelector('[aria-current="step"] > :last-child'));
        if (Math.abs(x - (box.left + box.width / 2)) > 2) out.push(`line opens with its current step at ${Math.round(x)}, not centred in ${Math.round(box.left)}-${Math.round(box.right)}`);
      }
      for (const cue of document.querySelectorAll('[data-slot="scroll-cue"]')) if (getComputedStyle(cue).getPropertyValue("--tw-gradient-from").replace(/\s/g, "") === "rgba(0,0,0,0)") out.push("a line's scroll cue has no colour");
      const rtlSnake = document.querySelector('[dir="rtl"] svg[role="progressbar"]');
      const marks = rtlSnake ? [...rtlSnake.querySelectorAll("[data-state]")].map(mid) : [];
      if (!(marks[0] > marks[1])) out.push("rtl snake does not start at the right edge");
      const names = [...document.querySelectorAll('[dir="rtl"] ol > li > :last-child')].map(mid);
      if (!(names[0] > names[1])) out.push("rtl line does not start at the right edge");
      for (const m of document.querySelectorAll('[dir="rtl"] [data-state]')) if (m.getScreenCTM().a < 0) { out.push("a glyph is mirrored under rtl"); break; }
      return out;
    });
    report(label, { failures: bad, knownGaps: [] });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// Phone surface (ADR-0019): every phone page at the phone device, strict —
// the page invariants with no known gaps, plus the PhoneShell/PhoneFrame
// contract: the shell marker, the action bar wholly above BottomNav (at the top
// and at the end of a scrolling body), and no page-level scroll in owned mode.
for (const slug of PHONE_PAGES) {
  const label = `${slug} @ phone (phone surface)`;
  let ctx;
  try {
    ctx = await browser.newContext(devices.phone);
    const page = await ctx.newPage();
    await page.goto(`${gallery.url}/#/phone/${slug}`);
    await page.waitForSelector('[data-slot="phone-shell"] h1', { timeout: 10000 });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    const result = await checkPageInvariants(page, devices.phone);
    const bad = [...result.failures];
    const barAboveNav = () =>
      page.evaluate(() => {
        const bar = document.querySelector('[data-slot="phone-frame-action-bar"]');
        const nav = document.querySelector('[data-slot="phone-shell"] > nav');
        if (!bar) return null;
        const b = bar.getBoundingClientRect();
        const n = nav.getBoundingClientRect();
        return b.bottom <= n.top + 0.5 && b.top >= 0 ? null : `action bar ${Math.round(b.top)}-${Math.round(b.bottom)}px, BottomNav top ${Math.round(n.top)}px`;
      });
    const mode = await page.$eval('[data-slot="phone-frame"]', (f) => f.dataset.viewport).catch(() => null);
    if (!mode) bad.push("phoneFrame: phone page renders no PhoneFrame");
    const top = await barAboveNav();
    if (top) bad.push(`phoneActionBar: not above BottomNav at scroll 0 (${top})`);
    if (mode === "owned") {
      const over = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      if (over > 0) bad.push(`phoneViewport: owned mode scrolls the page by ${over}px`);
    } else {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      const end = await barAboveNav();
      if (end) bad.push(`phoneActionBar: not above BottomNav at the end of the scroll (${end})`);
      // A band a phone archetype pins (`data-phone-pinned`, e.g. a lookup's search)
      // still sits flush under the frame header once the body has scrolled to its end.
      const unpinned = await page.evaluate(() => {
        const head = document.querySelector('[data-slot="phone-frame-header"]').getBoundingClientRect();
        return [...document.querySelectorAll("[data-phone-pinned]")]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => Math.abs(r.top - head.bottom) > 1 || r.bottom > window.innerHeight)
          .map((r) => `band ${Math.round(r.top)}-${Math.round(r.bottom)}px, header bottom ${Math.round(head.bottom)}px`);
      });
      if (unpinned.length) bad.push(`phonePinned: pinned band scrolled away (${unpinned.join("; ")})`);
    }
    if (slug === "phone-decision-queue") {
      // Every decision target (the bar's buttons, the up-decision control, Undo) is at least 44px and wholly inside the
      // viewport above BottomNav, and the page never scrolls vertically — in the live and the undo state.
      const W = devices.phone.viewport.width;
      const checkState = async (label) => {
        const targets = await page.$$eval('[data-slot="phone-frame-action-bar"] button, [data-slot="phone-frame-body"] button', (bs) =>
          bs.map((b) => { const r = b.getBoundingClientRect(); return { n: (b.textContent ?? "").trim(), h: r.height, w: r.width, t: r.top, b: r.bottom, l: r.left, r: r.right }; }));
        const nav = await page.$eval('[data-slot="phone-shell"] > nav', (n) => n.getBoundingClientRect().top);
        if (!targets.some((t) => t.n)) bad.push(`decisionQueue (${label}): no decision target`);
        for (const t of targets) {
          if (t.h < 44 || t.w < 44) bad.push(`decisionQueue (${label}): "${t.n}" target ${Math.round(t.w)}x${Math.round(t.h)}px, want >= 44px`);
          if (t.t < 0 || t.l < 0 || t.r > W || t.b > nav + 0.5) bad.push(`decisionQueue (${label}): "${t.n}" outside the safe area (${Math.round(t.t)}-${Math.round(t.b)}px, nav at ${Math.round(nav)}px)`);
        }
        await page.evaluate(() => window.scrollTo(0, 9999));
        const y = await page.evaluate(() => window.scrollY);
        if (y > 0) bad.push(`decisionQueue (${label}): the page scrolls vertically (scrollY ${y} after scrollTo 9999)`);
        await page.evaluate(() => window.scrollTo(0, 0));
        return targets;
      };
      await checkState("live");
      await page.goto(`${gallery.url}/#/phone/${slug}?state=undo`);
      await page.reload();
      await page.waitForSelector('[data-slot="phone-shell"] h1');
      await page.waitForTimeout(300);
      const undoTargets = await checkState("undo");
      if (!undoTargets.some((t) => /undo/i.test(t.n))) bad.push("decisionQueue: no Undo control in the undo state");
      // back to the live queue, so the contact-sheet shot below is the live state
      await page.goto(`${gallery.url}/#/phone/${slug}`);
      await page.reload();
      await page.waitForSelector('[data-slot="phone-shell"] h1');
      await page.waitForTimeout(300);
    }
    if (slug === "phone-status-overview") {
      // Every card action and header action is a >= 44px target; the demo's long note clamps (its text overflows the
      // clamped box) with its card's actions still rendered under it; the stack is taller than the viewport, and the
      // header actions stay in view at the end of the scroll.
      await page.evaluate(() => window.scrollTo(0, 0));
      const targets = await page.$$eval('[data-slot="phone-status-actions"] button, [data-slot="phone-frame-header-actions"] button', (bs) =>
        bs.map((b) => { const r = b.getBoundingClientRect(); return { n: (b.textContent || b.getAttribute("aria-label") || "").trim(), h: r.height, w: r.width }; }));
      if (targets.length < 5) bad.push(`statusOverview: ${targets.length} card/header actions, want the demo's >= 5`);
      for (const t of targets) if (t.h < 44 || t.w < 44) bad.push(`statusOverview: "${t.n}" target ${Math.round(t.w)}x${Math.round(t.h)}px, want >= 44px`);
      const clamp = await page.$$eval('[data-slot="phone-status-note"]', (ns) => ns.some((n) => n.scrollHeight > n.clientHeight + 1));
      if (!clamp) bad.push("statusOverview: no note clamps (the demo's long note should overflow its clamped box)");
      const over = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      if (over <= 0) bad.push("statusOverview: the card stack does not scroll, so the pinned-header check is vacuous");
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      const lost = await page.$$eval('[data-slot="phone-frame-header-actions"] button', (bs) =>
        bs.filter((b) => { const r = b.getBoundingClientRect(); return r.top < 0 || r.bottom > window.innerHeight; }).map((b) => b.getAttribute("aria-label")));
      if (lost.length) bad.push(`statusOverview: header actions scrolled out of view (${lost.join(", ")})`);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    const file = `${slug.replace(/[^\w-]/g, "_")}--phone.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
    shots.push({ slug, name: "phone", file, problems: [...bad, ...result.knownGaps] });
    report(label, { failures: bad, knownGaps: result.knownGaps });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

// The phone surface from `md` up (ADR-0020 §5): one nav landmark, at the top and
// first in the document; the content in one centred column of at most 1040px (640px
// for a form or thread); the action bar on the window's lower edge; nothing scrolls
// sideways, an owned page not at all. One page per slug, resized; four at a time.
const FORM_COLUMN = ["phone-task-form", "phone-thread", "phone-decision-queue"];
const wideCheck = async ({ slug, theme = "light" }) => {
  const bad = [];
  let ctx;
  try {
    ctx = await browser.newContext({ viewport: { width: 768, height: 900 }, reducedMotion: "reduce" });
    await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const page = await ctx.newPage();
    await page.goto(`${gallery.url}/#/phone/${slug}`);
    await page.waitForSelector('[data-slot="phone-shell"] h1', { timeout: 10000 });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(400); // colour transitions
    // The nav's own text, the active item on its pill and the rest on the bar: 4.5:1.
    bad.push(...(await page.evaluate(() => {
      const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const over = (...colors) => {
        for (const c of colors) { cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); }
        return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const lum = (rgb) => rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const nav = document.querySelector('[data-slot="phone-shell"] > nav');
      const bar = getComputedStyle(nav).backgroundColor;
      const items = [...nav.querySelectorAll("span")].filter((s) => s.querySelector("svg"));
      const fills = new Set();
      const out = items.flatMap((item) => {
        const css = getComputedStyle(item);
        fills.add(css.backgroundColor);
        const fill = over(bar, css.backgroundColor);
        const [hi, lo] = [lum(fill), lum(over(`rgb(${fill})`, css.color))].sort((a, b) => b - a);
        const r = (hi + 0.05) / (lo + 0.05);
        return r >= 4.5 ? [] : [`nav item "${item.textContent}" is ${r.toFixed(2)}:1, want 4.5:1`];
      });
      if (fills.size < 2) out.push("the active nav item has no pill of its own");
      return out;
    })));
    for (const width of [768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(200);
      for (const end of [false, true]) {
        await page.evaluate((e) => window.scrollTo(0, e ? document.documentElement.scrollHeight : 0), end);
        await page.waitForTimeout(50);
        const found = await page.evaluate(({ end, form, cards }) => {
          const out = [];
          const W = document.documentElement.clientWidth;
          const H = window.innerHeight;
          const box = (el) => el.getBoundingClientRect();
          const near = (a, b) => Math.abs(a - b) <= 1;
          const navs = [...document.querySelectorAll('nav, [role="navigation"]')].filter((n) => box(n).height > 0);
          // As on a device with a home indicator: the lowest part must cover the inset.
          document.querySelector('[data-slot="phone-shell"]').style.setProperty("--phone-edge", "34px");
          if (navs.length !== 1) return [`${navs.length} navigation landmarks, want 1`];
          const [nav] = navs;
          const header = document.querySelector('[data-slot="phone-frame-header"]');
          if (!near(box(nav).top, 0)) out.push(`nav top ${Math.round(box(nav).top)}px, want 0`);
          if (!(nav.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING)) out.push("nav comes after the page in the document");
          if (box(header).top < box(nav).bottom - 1) out.push(`header (${Math.round(box(header).top)}px) under the nav (${Math.round(box(nav).bottom)}px)`);
          if (end && document.documentElement.scrollHeight > H + 200 && !near(box(header).top, box(nav).bottom)) out.push("title row not pinned under the nav");
          if (document.documentElement.scrollWidth > W) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth}px`);
          const frame = document.querySelector('[data-slot="phone-frame"]');
          if (frame.dataset.viewport === "owned" && document.documentElement.scrollHeight > H) out.push("owned page scrolls");
          const body = document.querySelector('[data-slot="phone-frame-body"]');
          const css = getComputedStyle(body);
          const left = box(body).left + parseFloat(css.paddingLeft);
          const column = body.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
          const page = Math.min(1040, W - 32);
          if (!near(column, form ? Math.min(640, page) : page)) out.push(`content column ${Math.round(column)}px, want ${form ? Math.min(640, page) : page}px`);
          if (!near(left, (W - page) / 2)) out.push(`content starts at ${Math.round(left)}px, want ${(W - page) / 2}px`);
          for (const el of body.children) if (box(el).width > 0 && (box(el).left < left - 1 || box(el).right > left + column + 1)) out.push(`content leaves its column: ${el.dataset.slot ?? el.tagName}`);
          const bar = document.querySelector('[data-slot="phone-frame-action-bar"]');
          if (bar && !near(box(bar).bottom, H)) out.push(`action bar ends at ${Math.round(box(bar).bottom)}px, want ${H}px`);
          if (parseFloat(getComputedStyle(bar ?? body).paddingBottom) < 34) out.push("the lowest part does not cover the bottom inset");
          for (const item of nav.children) if (box(item).right > left + page + 1) out.push(`nav item "${item.textContent}" leaves the column by ${Math.round(box(item).right - left - page)}px`);
          for (const [i, item] of [...nav.children].entries()) if (i > 0 && item.firstElementChild && box(item).left < box(nav.children[i - 1].firstElementChild.firstElementChild ?? nav.children[i - 1]).right - 1) out.push(`nav item "${item.textContent}" overlaps its neighbour`);
          if (cards) {
            const at = [...document.querySelectorAll('[data-slot="phone-status-card"]')].map((c) => box(c));
            if (new Set(at.map((r) => Math.round(r.left))).size !== 2) out.push("status cards are not in two columns");
            if (at.some((r, i) => i > 0 && (r.left < at[i - 1].left - 1 || (near(r.left, at[i - 1].left) && r.top < at[i - 1].bottom)))) out.push("status cards leave the source order");
          }
          return out;
        }, { end, form: FORM_COLUMN.includes(slug.split("?")[0]), cards: slug === "phone-status-overview" || slug.includes("state=steps") });
        bad.push(...found.map((f) => `${width}px${end ? ", end of scroll" : ""}: ${f}`));
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const file = `${slug.replace(/[^\w-]/g, "_")}--phone-wide-${theme}.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70 });
    shots.push({ slug, name: `phone-wide ${theme}`, file, problems: bad });
  } catch (e) {
    bad.push(e.message.split("\n")[0]);
  } finally {
    await ctx?.close();
  }
  report(`${slug} @ 768/1280/1920 (phone surface from md up, ${theme})`, { failures: bad, knownGaps: [] });
};
const wideQueue = [...PHONE_PAGES.map((slug) => ({ slug })), ...WIDE_BRANDED];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (wideQueue.length) await wideCheck(wideQueue.shift());
}));

// The phone header surface (ADR-0020 §4) in a project's brand: one filled surface for the line, title and
// path, readable text, a title row that stays while the rest scrolls away, and a decision's own colour.
for (const theme of ["light", "dark"]) {
  for (const [name, route, fill] of [
    ["status path", "phone-status-overview?state=steps&brand=clinic", "--brand-header"],
    ["decision", "phone-task-form?state=decision&brand=clinic", "--attention"],
    ["entry", "phone-task-form?brand=clinic", "--brand-header"],
  ]) {
    const label = `phone header, ${name}, branded (${theme})`;
    let ctx;
    try {
      ctx = await browser.newContext({ ...devices.phone, reducedMotion: "reduce" });
      await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await ctx.newPage();
      await page.goto(`${gallery.url}/#/phone/${route}`);
      await page.waitForSelector('[data-slot="phone-frame-header"] h1', { timeout: 10000 });
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500); // colour transitions
      const result = await checkPageInvariants(page, devices.phone);
      const bad = [...result.failures];
      bad.push(...(await page.evaluate((role) => {
        const out = [];
        const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
        const over = (...colors) => { // paints the colours over each other, returns the opaque result
          for (const c of colors) { cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); }
          return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const lum = (rgb) => rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
        const want = over(`hsl(${getComputedStyle(document.documentElement).getPropertyValue(role)})`);
        const textIn = (root, fill) => {
          for (const el of root.querySelectorAll("*")) {
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || el.closest("svg") || (root.matches("[data-accent]") && el.closest("button"))) continue; // a card's button has its own fill
            const r = ratio(over(`rgb(${fill})`, getComputedStyle(el).color), fill);
            if (r < 4.5) out.push(`"${el.textContent.trim().slice(0, 30)}" is ${r.toFixed(2)}:1, want 4.5:1`);
          }
        };
        const blocks = [...document.querySelectorAll('[data-slot="phone-frame-line"], [data-slot="phone-frame-header"], [data-slot="phone-frame-band"]')];
        for (const block of blocks) {
          const got = over(getComputedStyle(block.firstElementChild.firstElementChild).backgroundColor);
          if (String(got) !== String(want)) out.push(`${block.dataset.slot} fill is rgb(${got}), want ${role} rgb(${want})`);
          textIn(block, want);
        }
        for (const card of document.querySelectorAll("[data-accent]")) textIn(card.querySelector('[data-slot="phone-status-note"]').parentElement, over(getComputedStyle(card).backgroundColor));
        const doc = document.documentElement;
        if (doc.scrollWidth > doc.clientWidth) out.push(`page scrolls sideways: ${doc.scrollWidth}px`);
        return out;
      }, fill)));
      await page.keyboard.press("Tab"); // keyboard modality, so `:focus-visible` matches
      for (const button of await page.locator('[data-slot="phone-frame-line"] button, [data-slot="phone-frame-header"] button').all()) {
        await button.focus();
        await page.waitForTimeout(200); // the ring fades in
        const ring = await readRing(page);
        if (!(ring.ratio >= 3)) bad.push(`focus ring: ${ring.color} is ${ring.ratio.toFixed(2)}:1 on the fill, want 3:1`);
      }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      const [title, band, scrolled, line] = await page.evaluate(() => [
        document.querySelector('[data-slot="phone-frame-header"] h1').getBoundingClientRect().top,
        document.querySelector('[data-slot="phone-frame-band"]')?.getBoundingClientRect().bottom ?? -1,
        window.scrollY,
        document.querySelector('[data-slot="phone-frame-line"]')?.offsetHeight ?? 0,
      ]);
      if (title < 0 || title > 56 + Math.max(0, line - scrolled)) bad.push(`title row not pinned at the end of the scroll (top ${Math.round(title)}px)`);
      if (name === "status path" && (scrolled === 0 || band > 56)) bad.push(`the path did not scroll away (scrollY ${scrolled}, bottom ${Math.round(band)}px)`);
      report(label, { failures: bad, knownGaps: result.knownGaps });
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

// SearchInput clear button at the touch step: the control-density layout demo's touch-density row
// renders a clearable SearchInput holding a value (lg). The clear button must be its own cell
// beside the input, so no tapOverlap finding may name it (search-input-clear-button-overlaps-input-at-touch).
{
  const label = "SearchInput clear button @ phone (touch density)";
  let ctx;
  try {
    ctx = await browser.newContext(devices.phone);
    const page = await ctx.newPage();
    await page.goto(`${gallery.url}/#/l/control-density`);
    await page.waitForSelector('button[aria-label="Clear search"]', { timeout: 10000 });
    await page.waitForLoadState("networkidle");
    const result = await checkPageInvariants(page, devices.phone);
    const bad = result.failures.filter((f) => f.startsWith("tapOverlap") && /Clear search/.test(f));
    report(label, { failures: bad, knownGaps: [] });
  } catch (e) {
    report(label, fail(e.message.split("\n")[0]));
  } finally {
    await ctx?.close();
  }
}

for (const [radio, shot, query, figureColumns] of SWF_VARIANTS) {
  for (const [name, device] of [...Object.entries(devices), ...widthSweep.map((d) => [`sweep ${d.viewport.width}`, d])]) {
    const label = `statement-with-filters ${radio} @ ${name}`;
    let ctx;
    try {
      let page;
      ({ ctx, page } = await open("statement-with-filters", device, query));
      const triad = name in devices;
      const knownGaps = { ...KNOWN_GAPS, ...pageGaps("statement-with-filters"), ...(triad ? {} : sweepGaps("statement-with-filters", device.viewport.width)) };
      const result = await checkPageInvariants(page, device, { knownGaps, column: triad ? columnFor("statement-with-filters", name) : undefined, fullBleed: FULL_BLEED.includes("statement-with-filters") });
      if (!(await page.$$eval('[data-slot="figure-table-header"] > *', (els, n) => els.length === n + 1, figureColumns))) result.failures.push(`${radio}: the variant does not render ${figureColumns} figure columns`);
      if (triad) {
        const file = `${shot}--${name}.jpg`;
        await page.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 70, scale: "css" });
        shots.push({ slug: shot, name, file, problems: [...result.failures, ...result.knownGaps] });
      }
      report(label, result);
    } catch (e) {
      report(label, fail(e.message.split("\n")[0]));
    } finally {
      await ctx?.close();
    }
  }
}

await browser.close();
gallery.close();

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rows = [...PAGES, "analytics-dashboard-edit", "matrix-grid-inspector", "matrix-grid-workbench", ...TD_VARIANTS.map(([, shot]) => shot), ...SWF_VARIANTS.map(([, shot]) => shot), "grouped-list-work-queue", ...PHONE_PAGES, ...new Set(WIDE_BRANDED.map((w) => w.slug))].map((slug) => {
  const cells = (PHONE_PAGES.includes(slug) ? ["phone", "phone-wide light"] : slug.includes("brand=clinic") ? ["phone-wide light", "phone-wide dark"] : Object.keys(devices)).map((name) => {
    const s = shots.find((x) => x.slug === slug && x.name === name);
    if (!s) return `<figure class="bad"><figcaption>${name}: not rendered</figcaption></figure>`;
    const note = s.problems.length ? `<ul>${s.problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : "";
    return `<figure class="${s.problems.length ? "bad" : ""}"><a href="${s.file}"><img src="${s.file}" loading="lazy" alt="${slug} at ${name}"></a><figcaption>${name}${devices[name] ? ` ${devices[name].viewport.width}x${devices[name].viewport.height}` : " 1280x900"}</figcaption>${note}</figure>`;
  });
  return `<section><h2>${slug}</h2><div class="row">${cells.join("")}</div></section>`;
});
fs.writeFileSync(
  path.join(OUT, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>check:viewports ${new Date().toISOString()}</title>
<style>body{font:14px system-ui;margin:16px;background:#f6f6f6}h2{font-size:16px;margin:24px 0 8px}
.row{display:flex;gap:16px;align-items:flex-start}figure{margin:0;background:#fff;padding:8px;border:2px solid transparent}
figure.bad{border-color:#d33}figure:nth-child(1){flex:4}figure:nth-child(2){flex:3}figure:nth-child(3){flex:1}
img{width:100%;display:block}ul{color:#b00;margin:6px 0 0;padding-left:18px}</style>
<h1>check:viewports — ${failures.length ? `${failures.length} failing` : "all ok"}</h1>${rows.join("")}`,
);

console.log(failures.length ? `FAILED: ${failures.length}/${total}` : `PASSED: ${total}/${total}`);
console.log(`contact sheet: ${path.join(OUT, "index.html")}`);
process.exit(failures.length ? 1 : 0);
