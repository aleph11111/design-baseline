// The four devices every page is tested at (operator requirement 2026-10-29,
// tablet 2026-12-10; docs/STYLE.md "The devices"). One copy: the donor's check:viewports and
// every consumer's playwright.config import these — never retype the numbers.
// Zero-dependency on purpose, so a consumer's Playwright config can load it.

/** 27-inch QHD monitor (a 27-inch 5K at 2x gives the same CSS size). */
export const desk27 = Object.freeze({
  viewport: Object.freeze({ width: 2560, height: 1440 }),
  deviceScaleFactor: 1,
  isMobile: false,
  hasTouch: false,
});

/** MacBook Pro 14-inch at its default scaling. */
export const laptop14 = Object.freeze({
  viewport: Object.freeze({ width: 1512, height: 982 }),
  deviceScaleFactor: 2,
  isMobile: false,
  hasTouch: false,
});

/** iPad class tablet, landscape: the desktop set plus the 44pt tap rule. */
export const tablet = Object.freeze({
  viewport: Object.freeze({ width: 1180, height: 820 }),
  deviceScaleFactor: 2,
  isMobile: false,
  hasTouch: true,
});

/** iPhone 15 class phone. */
export const phone = Object.freeze({
  viewport: Object.freeze({ width: 390, height: 844 }),
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
});

export const devices = Object.freeze({ desk27, laptop14, tablet, phone });

// Real-window widths, checked for layout invariants only — not delivery
// devices, no pixel baselines, not in `devices` / `playwrightProjects`.

/** A real 14-inch MacBook Chrome window (browser chrome + side panel). */
export const laptop14Window = Object.freeze({
  viewport: Object.freeze({ width: 1133, height: 739 }),
  deviceScaleFactor: 2,
  isMobile: false,
  hasTouch: false,
});

/** The fragile 1024-1512 band where `sm` / `lg` viewport breakpoints switch (1512 is `laptop14`). */
const atWidth = (width) => Object.freeze({ ...laptop14Window, viewport: Object.freeze({ width, height: 739 }) });
export const widthSweep = Object.freeze([atWidth(1024), laptop14Window, atWidth(1280)]);

/** Spread into a Playwright config: `projects: playwrightProjects`. */
export const playwrightProjects = Object.freeze(
  Object.entries(devices).map(([name, use]) => Object.freeze({ name, use })),
);
