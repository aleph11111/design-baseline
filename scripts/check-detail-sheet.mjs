// Real-browser check for list-with-detail's content-sized detail overlay
// (ADR-0010). jsdom has no layout, so ListWithDetailShell.test.tsx only sees the
// class hooks and a stubbed overflow; this measures a development build of the
// gallery (development, so the dev-only overflow warning is live).
// Run: npm run check:detail-sheet  (builds gallery-dist-dev first, uses local Chrome).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, serveDir, launchChrome } from "./lib/serve-gallery.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../gallery-dist-dev");

const gallery = await serveDir(DIST);
const url = `${gallery.url}/#/a/list-with-detail`;

const browser = await launchChrome();
const failures = [];
let n = 0;
const CASES = [
  // panel = the shell's page title; row = the identifier text to click (a table cell or an action row)
  { label: "7-column table @ 1280", width: 1280, panel: "Episode archive", row: "Riverbed", want: (w) => w > 448 && w < 1216, wantText: "> 448px, < ceiling 1216px", scrollFree: true, warns: false },
  { label: "summary detail @ 1280", width: 1280, panel: "Podcast Library", row: "Riverbed", want: (w) => w === 448, wantText: "448px (floor)", scrollFree: true, warns: false },
  { label: "over-ceiling table @ 1280", width: 1280, panel: "Episode archive", row: "Three Things", want: (w) => w === 1216, wantText: "1216px (ceiling)", scrollFree: false, warns: true },
  { label: "7-column table @ 390", width: 390, panel: "Episode archive", row: "Riverbed", want: (w) => w === 390, wantText: "390px (full-screen)", scrollFree: false, warns: false },
  // Free text (ADR-0010 amendment): a marked description column wraps, so the
  // sheet stays under the ceiling; unmarked, it reaches it and the warning
  // names FreeTextCell before the route escalation.
  { label: "free-text table, marked @ 1280", width: 1280, panel: "Materialanforderungen", row: "MA-2041", want: (w) => w > 448 && w < 1216, wantText: "> 448px, < ceiling 1216px", scrollFree: true, warns: false, wraps: true },
  { label: "free-text table, unmarked @ 1280", width: 1280, panel: "Materialanforderungen", row: "MA-2042", want: (w) => w === 1216, wantText: "1216px (ceiling)", scrollFree: false, warns: true, warnText: "FreeTextCell" },
  // Three detail actions beside a long title: the actions sit on a row beneath
  // it, so the title stays readable (it collapsed to 0px before the bar
  // wrapped). From `sm` up the typed row holds one line and widens the overlay
  // past the floor (ADR-0010 amendment "typed header actions hold one row";
  // ~510px here: the 437px row plus the bar's padding), so the floor is not
  // the expectation; the one-row cap is.
  { label: "3 actions + long title @ 1280", width: 1280, panel: "Show management", row: "Riverbed", want: (w) => w > 448 && w < 1216, wantText: "> 448px, < ceiling 1216px", scrollFree: true, warns: false, minTitle: 200, maxActionRows: 1 },
  { label: "3 actions + long title @ 390", width: 390, panel: "Show management", row: "Riverbed", want: (w) => w === 390, wantText: "390px (full-screen)", scrollFree: true, warns: false, minTitle: 200 },
  // Typed detail actions at the device triad: 1 primary + 2 secondary + ⋯
  // inline, so the header is the title row plus at most one actions row.
  { label: "typed actions + ⋯ @ desk27 2560", width: 2560, panel: "Show operations", row: "Riverbed", want: (w) => w >= 448 && w < 2496, wantText: ">= 448px, < ceiling 2496px", scrollFree: true, warns: false, minTitle: 200, maxActionRows: 1 },
  { label: "typed actions + ⋯ @ laptop14 1512", width: 1512, panel: "Show operations", row: "Riverbed", want: (w) => w >= 448 && w < 1448, wantText: ">= 448px, < ceiling 1448px", scrollFree: true, warns: false, minTitle: 200, maxActionRows: 1 },
  { label: "typed actions + ⋯ @ phone 390", width: 390, panel: "Show operations", row: "Riverbed", want: (w) => w === 390, wantText: "390px (full-screen)", scrollFree: true, warns: false, minTitle: 200, maxActionRows: 1 },
  { label: "free-text table, marked @ 390", width: 390, panel: "Materialanforderungen", row: "MA-2041", want: (w) => w === 390, wantText: "390px (full-screen)", scrollFree: false, warns: false },
  // Detail stepping: ˄/˅ sit in the header bar beside the close button, never under it.
  { label: "stepper + title @ 1280", width: 1280, panel: "Production budget", row: "Episode 1 · Ines Duarte", want: (w) => w === 448, wantText: "448px (floor)", scrollFree: true, warns: false, minTitle: 100, maxActionRows: 1 },
  { label: "stepper + title @ phone 390", width: 390, panel: "Production budget", row: "Episode 1 · Ines Duarte", want: (w) => w === 390, wantText: "390px (full-screen)", scrollFree: true, warns: false, minTitle: 100, maxActionRows: 1 },
];
// The summary band stays pinned below the app header while the page scrolls
// past its rows (desk27 is tall enough that the page may not scroll).
const PIN_WIDTHS = [1512, 390];
const total = CASES.length + PIN_WIDTHS.length;
const report = (label, ok, detail) => {
  n++;
  console.log(`[${new Date().toTimeString().slice(0, 8)}] ${n}/${total} ${ok ? "ok  " : "FAIL"} ${label}: ${detail}`);
  if (!ok) failures.push(label);
};
console.log(`detail-sheet check: ${total} cases against ${DIST} (Chrome: ${CHROME})`);

for (const c of CASES) {
  try {
    const page = await browser.newPage({ viewport: { width: c.width, height: 900 } });
    const warnings = [];
    page.on("console", (m) => m.type() === "warning" && m.text().includes("[list-with-detail]") && warnings.push(m.text()));
    await page.goto(url);
    const section = page.locator("section").filter({ has: page.getByRole("heading", { name: c.panel, exact: true }) });
    await section.getByText(c.row, { exact: true }).first().click();
    const dialog = page.locator('[role="dialog"]').first();
    await dialog.waitFor();
    await page.waitForTimeout(700); // slide-in animation + the guard's rAF
    const m = await dialog.evaluate((el) => {
      const scrollers = [...el.querySelectorAll("*")].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX));
      return {
        w: Math.round(el.getBoundingClientRect().width),
        // the title is contained so it can't widen the sheet — it must still show
        title: Math.round(el.querySelector("h2")?.getBoundingClientRect().width ?? 0),
        // the Sheet close button must overlap neither the title nor an action
        closeHits: (() => {
          const close = [...el.children].find((b) => b.tagName === "BUTTON" && getComputedStyle(b).position === "absolute");
          if (!close) return -1; // no close button found: fail, never pass vacuously
          const c = close.getBoundingClientRect();
          const hit = (r) => r.width > 0 && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top;
          const bar = el.querySelector('[data-slot="surface-header"]');
          const others = bar ? [bar.querySelector("h2"), ...bar.querySelectorAll("button")].filter((e) => e && e !== close) : [];
          return others.filter((e) => hit(e.getBoundingClientRect())).length;
        })(),
        // distinct rows the header bar's action buttons sit on
        actionRows: new Set(
          [...(el.querySelector('[data-slot="surface-header"]')?.querySelectorAll("button") ?? [])].map((b) =>
            Math.round(b.getBoundingClientRect().top),
          ),
        ).size,
        // the actions stay inside the sheet
        actionsOut: [...(el.querySelector('[data-slot="surface-header"]')?.querySelectorAll("button") ?? [])].filter(
          (b) => b.getBoundingClientRect().right > el.getBoundingClientRect().right + 0.5,
        ).length,
        sideways: scrollers.filter((e) => e.scrollWidth > e.clientWidth + 1).length,
        // free-text cells that wrap onto more than one line; every other cell
        // must stay on one line
        wrapped: [...el.querySelectorAll("td[data-free-text] > div")].filter(
          (d) => d.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(d).lineHeight),
        ).length,
        multiline: [...el.querySelectorAll("td:not([data-free-text])")].filter(
          (td) => td.firstChild && getComputedStyle(td).whiteSpace !== "nowrap",
        ).length,
      };
    });
    const wrapOk = !c.wraps || (m.wrapped > 0 && m.multiline === 0);
    const warnOk = warnings.length === (c.warns ? 1 : 0) && (!c.warnText || warnings.every((t) => t.includes(c.warnText)));
    const ok = c.want(m.w) && m.title >= (c.minTitle ?? 1) && m.closeHits === 0 && (!c.scrollFree || m.sideways === 0) && warnOk && wrapOk && m.actionsOut === 0 && (!c.maxActionRows || m.actionRows <= c.maxActionRows);
    report(c.label, ok, `${m.w}px (want ${c.wantText}), title ${m.title}px${c.minTitle ? ` (want >= ${c.minTitle})` : ""}, ${m.closeHits} close-button overlap(s), ${m.sideways} sideways scroller(s), ${warnings.length} warning(s) (want ${c.warns ? 1 : 0}${c.warnText ? ` naming ${c.warnText}` : ""})${c.maxActionRows ? `, ${m.actionRows} action row(s) (want <= ${c.maxActionRows}), ${m.actionsOut} action(s) outside the sheet` : ""}${c.wraps ? `, ${m.wrapped} wrapped free-text cell(s), ${m.multiline} wrapping non-free-text cell(s)` : ""}`);
    await page.close();
  } catch (e) {
    report(c.label, false, e.message.split("\n")[0]);
  }
}

for (const width of PIN_WIDTHS) {
  const label = `summary band pins @ ${width}`;
  try {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(url);
    const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Production budget", exact: true }) });
    const band = section.locator('[data-slot="list-summary"]');
    await band.waitFor();
    // Scroll so the table's middle sits at the viewport top: the band must hold
    // at the sticky offset instead of leaving with the rows above it.
    const m = await band.evaluate(async (el) => {
      const table = el.parentElement.querySelector("table");
      const t = table.getBoundingClientRect();
      window.scrollBy(0, t.top + t.height / 2);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const stickyTop = parseFloat(getComputedStyle(el).top);
      // The band's offset is AppShell's --db-sticky-top (the sticky header
      // slot's height, published in layout/AppShell.tsx). Measure that header
      // directly: the band must sit at or below its bottom edge, never under it.
      const header = [...document.querySelectorAll("div")].find(
        (d) => getComputedStyle(d).position === "sticky" && getComputedStyle(d).top === "0px" && d.getBoundingClientRect().height > 0,
      );
      return {
        top: Math.round(el.getBoundingClientRect().top),
        stickyTop: Math.round(stickyTop),
        headerBottom: header ? Math.round(header.getBoundingClientRect().bottom) : -1,
        tableTop: Math.round(table.getBoundingClientRect().top),
      };
    });
    const ok = m.headerBottom > 0 && Math.abs(m.top - m.stickyTop) <= 1 && m.top >= m.headerBottom - 1 && m.tableTop < m.top;
    report(label, ok, `band top ${m.top}px (want sticky offset ${m.stickyTop}px, >= app header bottom ${m.headerBottom}px), table top ${m.tableTop}px (want above the band, i.e. scrolled)`);
    await page.close();
  } catch (e) {
    report(label, false, e.message.split("\n")[0]);
  }
}

await browser.close();
gallery.close();
console.log(failures.length ? `FAILED: ${failures.length}/${total}` : `PASSED: ${total}/${total}`);
process.exit(failures.length ? 1 : 0);
