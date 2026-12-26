import * as React from "react";

const MOBILE_BREAKPOINT = 768;
/** Tailwind `xl`: below it the work surface is too narrow for an inline toolbar band. */
const XL_BREAKPOINT = 1280;

const noop = () => {};

/**
 * Seeded synchronously from `matchMedia` so the first paint is already correct
 * (no desktop-first flash). The server snapshot is `false`: SSR markup matches
 * the desktop render. `unknown` is the answer where there is no viewport to ask.
 */
export function useMediaQuery(query: string, unknown = false): boolean {
  // jsdom (consumer test suites rendering a PageFrame) has no matchMedia.
  const has = typeof window !== "undefined" && typeof window.matchMedia === "function";
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!has) return noop;
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [has, query],
  );
  const getSnapshot = () => (has ? window.matchMedia(query).matches : unknown);
  return React.useSyncExternalStore(subscribe, getSnapshot, () => unknown);
}

const useBelow = (breakpoint: number, unknown?: boolean) =>
  useMediaQuery(`(max-width: ${breakpoint - 1}px)`, unknown);

/** `unknown`: what to assume on the server and in jsdom. Pass `true` on a phone-first surface. */
export function useIsMobile(unknown = false) {
  return useBelow(MOBILE_BREAKPOINT, unknown);
}

/** Viewport narrower than `xl` (1280px) — the toolbar band collapses into the filter sheet. */
export function useIsBelowXl() {
  return useBelow(XL_BREAKPOINT);
}
