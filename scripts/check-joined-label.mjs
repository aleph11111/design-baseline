// Real-browser check: a joined toolbar label yields (ellipsis) before the
// control value truncates. jsdom can't measure layout. Run: npm run check:joined-label
// (builds gallery-dist first, uses local Chrome). Guards the grid layout of joined controls
// (label column auto = its text up to 8rem; value column floored at content width in
// SegmentedControl, and a content-fit SelectTrigger / SelectField frame `shrink-0`, so the band
// scrolls instead of clipping the value — `max-w-full` caps it at a narrower container; a
// NativeField input keeps that floor in the band but its value cell carries min-w-0, and the
// filter sheet re-scopes the row's track to 130px + minmax(0,1fr), so a number input can
// shrink below its intrinsic width there): dropping any of that fails the band runs or the
// 430px sheet runs.
// The custom flex consumer row guards JOINED_LABEL_CLASS's own floor: a label narrower than
// min(text, 8rem) (a `max-w-24` cap, a `min-w-0` + shrink regression) fails the stub assertion.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHROME, serveDir, launchChrome } from "./lib/serve-gallery.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../gallery-dist");

const gallery = await serveDir(DIST);
const url = `${gallery.url}/#/l/page-frame`;

const browser = await launchChrome();
const failures = [];
let n = 0;
const total = 17;
const report = (label, ok, detail) => {
  n++;
  console.log(`[${new Date().toTimeString().slice(0, 8)}] ${n}/${total} ${ok ? "ok  " : "FAIL"} ${label}: ${detail}`);
  if (!ok) failures.push(label);
};
console.log(`joined-label check: ${total} widths against ${DIST} (Chrome: ${CHROME})`);

// Per joined control (select trigger, segmented radiogroup, native field row): label
// text truncated, value (the last non-icon child: select value / last segment / input
// cell) whole and inside the control root. The 1440px run is the revert-sensitive one:
// the sheet at 430px pins its own label column, so it only guards the fixed 130px.
const measure = (root) =>
  [...root.querySelectorAll("[data-joined-label]")].map((label) => {
    const trigger = label.parentElement;
    const cell = [...trigger.children].filter((c) => c !== label && c.tagName.toLowerCase() !== "svg").pop();
    // a native field wraps its input: measure the input, whose own overflow is the clipped text
    const value = cell.querySelector("input") ?? cell;
    // every segment of a segmented control, not just the last
    const parts = trigger.getAttribute("role") === "radiogroup" ? [...trigger.querySelectorAll("[role=radio]")] : [value];
    const text = label.firstElementChild;
    const t = trigger.getBoundingClientRect();
    return {
      // the first value cell starts right after the label (gap-1/gap-2 at most): no stretched label track
      gapOk: label.nextElementSibling.getBoundingClientRect().left - label.getBoundingClientRect().right <= 12,
      builtin: !label.closest("[data-flex-consumer]"),
      // the floor: the label cell is never narrower than its full text capped at 8rem (128px) —
      // covers "≥4 characters" and "truncates only at the cap" at once
      stubbed: label.getBoundingClientRect().width < Math.min(text.scrollWidth + parseFloat(getComputedStyle(label).paddingLeft) + parseFloat(getComputedStyle(label).paddingRight) + parseFloat(getComputedStyle(label).borderRightWidth), 128) - 1,
      labelW: Math.round(label.getBoundingClientRect().width),
      labelTruncated: text.scrollWidth > text.clientWidth,
      valueWhole: parts.every((p) => p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1 && p.getBoundingClientRect().right <= t.right + 1),
    };
  });

const run = async (width, openSheet, allowFloor = false, testid = "crowded-band", expected = openSheet ? 4 : 5) => {
  const label = `${width}px`;
  try {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(url);
    const band = page.locator(`[data-testid="${testid}"]`);
    await band.waitFor({ timeout: 5000 });
    if (openSheet) {
      await band.getByRole("button", { name: /filter/i }).first().click();
      await page.waitForSelector('[role="dialog"] [data-joined-label]', { timeout: 5000 });
    }
    const all = await page.evaluate(
      `(${measure})(document.querySelector(${JSON.stringify(openSheet ? '[role="dialog"]' : `[data-testid="${testid}"]`)}))`,
    );

    // crowded-band: select, select, segmented control, native field (+ custom flex consumer outside the sheet)
    if (all.length !== expected) throw new Error(`expected ${expected} joined controls, found ${all.length}`);
    // At 1440/430 every label is crowded enough to truncate; at the narrow desktop width
    // the labels may already sit at their floor, so only "value whole" is asserted there.
    const rows = all;
    // fixed-width boxes truncate their value by design; only content-sized controls must keep it whole
    const fixedBox = testid === "fixed-width-band";
    const bad = rows.filter((r) => !r.gapOk || (!openSheet && r.stubbed) || (!fixedBox && !r.valueWhole));
    // crowded for real: at least one BUILT-IN control's label must have given way (else the demo proves nothing)
    if (!allowFloor && !rows.filter((r) => r.builtin).some((r) => r.labelTruncated)) bad.push({ error: "no label truncated — demo not crowded" });
    // sheet column must stay the fixed 130px on every row
    const widthOk = !openSheet || rows.every((r) => r.labelW === 130);
    report(`joined labels @ ${label}`, bad.length === 0 && widthOk, JSON.stringify(rows));
    await page.close();
  } catch (e) {
    report(`joined labels @ ${label}`, false, e.message.split("\n")[0]);
  }
};
await run(1440, false);
await run(430, true, true); // sheet labels wrap (v0.10.4): "a label truncated" cannot hold there
// 1280 = `xl`, the narrowest width the band is still inline (below it the fields sit in the sheet).
await run(1280, false, true);
await run(1440, false, true, "german-label-band", 3);
await run(1280, false, true, "german-label-band", 3);
await run(430, true, true, "fixed-width-band", 4); // width-classed fields in the sheet: no gap after the label

// Explicit width (w-28 / w-40) sets the WHOLE box: the grid must fit its frame, and the frame
// must have exactly the declared width — no overflow onto the next band item.
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url);
  await page.locator('[data-testid="fixed-width-band"]').waitFor({ timeout: 5000 });
  const fixed = await page.evaluate(() =>
    [...document.querySelectorAll('[data-testid="fixed-width-band"] [data-joined-label]')].map((label) => {
      const grid = label.parentElement;
      const frame = grid.parentElement;
      const f = frame.getBoundingClientRect();
      const kids = [...grid.children].map((c) => c.getBoundingClientRect().right);
      // surplus width must go to the value, never stretch the label cell past its own content
      const cs = getComputedStyle(label);
      const natural = label.firstElementChild.scrollWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth);
      const labelStretched = label.getBoundingClientRect().width > natural + 2;
      return { labelW: Math.round(label.getBoundingClientRect().width), labelSW: label.scrollWidth, frameW: Math.round(f.width), gridFits: grid.scrollWidth <= grid.clientWidth + 1 && Math.max(...kids) <= f.right + 1, labelStretched, stubbed: label.getBoundingClientRect().width < Math.min(natural, 56) - 1 /* narrow box: ≥ ~4ch + padding (the 60% cap) */ };
    }),
  );
  const ok = fixed.length === 4 && [112, 320, 256, 160].every((w, i) => fixed[i].frameW === w) && fixed.every((r) => r.gridFits && !r.labelStretched && !r.stubbed);
  report("fixed-width boxes @ 1440px (w-28, w-80, w-64, w-40)", ok, JSON.stringify(fixed));
  await page.close();
} catch (e) {
  report("fixed-width boxes @ 1440px (w-28, w-80, w-64, w-40)", false, e.message.split("\n")[0]);
}

// The toolbar search must reach its max-w-sm (24rem = 384px) when the band has room: the band
// lays a toolbar wrapper out as one content-sized flex item, so a wrapper that does not grow
// leaves the search's flex-1 nothing to fill and it sits at its 14rem (224px) floor.
for (const width of [2560, 1512]) {
  const label = `toolbar search max width @ ${width}px`;
  try {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${gallery.url}/#/a/list-with-detail`);
    const box = page.getByRole("searchbox").first();
    await box.waitFor({ timeout: 5000 });
    const w = await box.evaluate((el) => Math.round(el.parentElement.getBoundingClientRect().width));
    report(label, w === 384, `${w}px, want 384px`);
    await page.close();
  } catch (e) {
    report(label, false, e.message.split("\n")[0]);
  }
}

// Content-fit selects (no width class): sized to label + the WIDEST option, never the band.
// Every content-fit select on the page carries option ghosts (a trigger without `options` would
// pass the other assertions vacuously) and no ghost is clipped by the value cell at desk width.
// The page-frame route plus every archetype demo whose band holds a labelled select.
for (const [route, min] of [[url, 2], [`${gallery.url}/#/a/statement-with-filters`, 3], [`${gallery.url}/#/a/analytics-dashboard`, 1], [`${gallery.url}/#/a/matrix-grid`, 1]]) {
const what = `content-fit selects @ 1440px ${route.split("#")[1]} (ghosts present, longest option whole, not stretched)`;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(route);
  await page.locator("[data-toolbar-band] [data-joined-label]").first().waitFor({ timeout: 5000 });
  const fit = await page.evaluate(() =>
    [...document.querySelectorAll('button[role="combobox"]:has(> [data-joined-label])')]
      // the 360px narrow demo truncates by design (its own run below)
      .filter((t) => getComputedStyle(t).display === "grid" && t.closest("[data-toolbar-band]") && !t.closest('[data-testid="content-fit-narrow"]'))
      .map((t) => {
        const ghosts = [...t.querySelectorAll(":scope > [data-option-ghost]")];
        const value = [...t.children].filter((c) => c.tagName.toLowerCase() !== "svg").pop();
        const v = value.getBoundingClientRect();
        // the option TEXT width (a Range), not the span's box: the span stretches with its grid column
        const textW = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
        const widest = Math.max(0, ...ghosts.map(textW));
        return {
          name: t.querySelector("[data-joined-label]").textContent,
          ghosts: ghosts.length,
          // longest option fits the value cell whole
          ghostsWhole: ghosts.every((g) => textW(g) <= v.width + 1),
          // not stretched: the value cell is no wider than the widest option
          stretched: v.width > widest + 1,
        };
      }),
  );
  const bad = fit.filter((r) => r.ghosts === 0 || !r.ghostsWhole || r.stretched);
  report(what, fit.length >= min && bad.length === 0, JSON.stringify(bad.length ? bad : fit));
  await page.close();
} catch (e) {
  report(what, false, e.message.split("\n")[0]);
}
}

// Width is stable across a selection change: short option -> longest option.
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url);
  const band = page.locator('[data-testid="content-fit-band"]');
  await band.waitFor({ timeout: 5000 });
  const widths = [];
  for (const [name, longest] of [["Jahr", "2026 · A+B"], ["Struktur", "HGB §275 GKV"]]) {
    const trigger = band.getByRole("combobox", { name });
    const before = (await trigger.boundingBox()).width;
    await trigger.click();
    await page.getByRole("option", { name: longest }).click();
    await page.waitForFunction(([n, l]) => [...document.querySelectorAll('[data-testid="content-fit-band"] button[role="combobox"]')].some((t) => t.textContent.includes(n) && t.lastElementChild.previousElementSibling.textContent === l), [name, longest]);
    const after = (await trigger.boundingBox()).width;
    const valueWhole = await trigger.evaluate((t) => { const v = t.lastElementChild.previousElementSibling; return v.scrollWidth <= v.clientWidth + 1; });
    widths.push({ name, before, after, valueWhole });
  }
  const ok = widths.every((w) => Math.abs(w.before - w.after) < 0.5 && w.valueWhole);
  report("content-fit width stable across selection @ 1440px", ok, JSON.stringify(widths));
  await page.close();
} catch (e) {
  report("content-fit width stable across selection @ 1440px", false, e.message.split("\n")[0]);
}

// Narrow container (360px): a content-fit band select whose longest option is wider than the
// container caps at it (value ellipsized, chevron inside); outside a band a labelled select fills
// its row with no option ghosts and a start-aligned value. Nothing widens the container or page.
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url);
  const box = page.locator('[data-testid="content-fit-narrow"]');
  await box.waitFor({ timeout: 5000 });
  const r = await box.evaluate((root) => {
    const b = root.getBoundingClientRect();
    const textLeft = (el) => { const x = document.createRange(); x.selectNodeContents(el); return x.getBoundingClientRect().left; };
    const triggers = [...root.querySelectorAll('button[role="combobox"]')].map((t) => {
      const tr = t.getBoundingClientRect();
      const value = [...t.children].filter((c) => c.tagName.toLowerCase() !== "svg").pop();
      const v = value.getBoundingClientRect();
      return {
        band: !!t.closest("[data-toolbar-band]"),
        inside: tr.right <= b.right + 0.5 && t.querySelector("svg").getBoundingClientRect().right <= tr.right + 0.5 && v.right <= tr.right + 0.5,
        ghosts: t.querySelectorAll("[data-option-ghost]").length,
        // the parent's content box (the form card has padding)
        fills: (() => { const p = t.parentElement, cs = getComputedStyle(p); return Math.abs(tr.width - (p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))) < 1; })(),
        // line-clamp overflows vertically: same predicate as the band runs' valueWhole
        ellipsized: value.scrollWidth > value.clientWidth + 1 || value.scrollHeight > value.clientHeight + 1,
        startAligned: textLeft(value) - v.left <= 1,
      };
    });
    return { overflow: root.scrollWidth > root.clientWidth, page: document.documentElement.scrollWidth > window.innerWidth, triggers };
  });
  const band = r.triggers.filter((t) => t.band);
  const form = r.triggers.filter((t) => !t.band);
  // form: bare labelled triggers with the long value (ellipsized) and the short one (start-aligned,
  // the case a centred button would fail), then a stacked SelectField
  const ok = !r.overflow && !r.page && band.length === 1 && form.length === 3 &&
    r.triggers.every((t) => t.inside && t.startAligned) &&
    band.every((t) => t.ghosts > 0 && t.ellipsized) &&
    form.every((t) => t.ghosts === 0 && t.fills) && form[0].ellipsized && !form[1].ellipsized;
  report("content-fit capped in a 360px container @ 1440px", ok, JSON.stringify(r));
  await page.close();
} catch (e) {
  report("content-fit capped in a 360px container @ 1440px", false, e.message.split("\n")[0]);
}

// Phone filter sheet: content-fit is a band device only — the sheet's own `w-full!` still makes
// every select fill its row (all rows line up), ghosts or not.
try {
  const page = await browser.newPage({ viewport: { width: 430, height: 900 } });
  await page.goto(`${gallery.url}/#/a/statement-with-filters`);
  await page.getByRole("button", { name: /filter/i }).first().click();
  await page.waitForSelector('[role="dialog"] [data-joined-label]', { timeout: 5000 });
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('[role="dialog"] button[role="combobox"]:has(> [data-joined-label])')].map((t) => ({
      name: t.querySelector("[data-joined-label]").textContent,
      w: Math.round(t.getBoundingClientRect().width),
      col: Math.round(t.closest('[role="dialog"] .flex.flex-col.gap-3').getBoundingClientRect().width),
    })),
  );
  report("content-fit selects fill the filter-sheet row @ 430px", rows.length >= 3 && rows.every((r) => Math.abs(r.w - r.col) <= 1), JSON.stringify(rows));
  await page.close();
} catch (e) {
  report("content-fit selects fill the filter-sheet row @ 430px", false, e.message.split("\n")[0]);
}

// Non-sheet narrow host: outside the band and the filter sheet a joined number field must
// shrink into its container (default track minmax(0,1fr)), not overflow at its 258px intrinsic width.
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url);
  await page.locator('[data-testid="joined-narrow-host"]').waitFor({ timeout: 5000 });
  const r = await page.evaluate(() => {
    const host = document.querySelector('[data-testid="joined-narrow-host"]');
    const input = host.querySelector("input");
    return { host: Math.round(host.getBoundingClientRect().width), inputRight: input.getBoundingClientRect().right, hostRight: host.getBoundingClientRect().right, scroll: host.scrollWidth > host.clientWidth };
  });
  report("joined number field in a 430px non-sheet host", r.host === 430 && r.inputRight <= r.hostRight + 0.5 && !r.scroll, JSON.stringify(r));
  await page.close();
} catch (e) {
  report("joined number field in a 430px non-sheet host", false, e.message.split("\n")[0]);
}

await browser.close();
gallery.close();
console.log(failures.length ? `FAILED: ${failures.length}/${total}` : `PASSED: ${total}/${total}`);
process.exit(failures.length ? 1 : 0);
