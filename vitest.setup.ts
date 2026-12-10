// jsdom's default innerWidth is 1024 — below `xl`, where ToolbarBand collapses
// into the filter sheet. Tests of the desktop band start at an `xl` width;
// a test that wants a narrower viewport sets innerWidth itself.
// DOM-free (`@vitest-environment node`) files have no window.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 1280 });
}
