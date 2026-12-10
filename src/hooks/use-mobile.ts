import * as React from "react";

const MOBILE_BREAKPOINT = 768;
/** Tailwind `xl`: below it the work surface is too narrow for an inline toolbar band. */
const XL_BREAKPOINT = 1280;

function useBelow(breakpoint: number) {
  const [below, setBelow] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    // jsdom (consumer test suites rendering a PageFrame) has no matchMedia.
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const onChange = () => {
      setBelow(window.innerWidth < breakpoint);
    };
    mql.addEventListener("change", onChange);
    setBelow(window.innerWidth < breakpoint);
    return () => mql.removeEventListener("change", onChange);
  }, [breakpoint]);

  return !!below;
}

export function useIsMobile() {
  return useBelow(MOBILE_BREAKPOINT);
}

/** Viewport narrower than `xl` (1280px) — the toolbar band collapses into the filter sheet. */
export function useIsBelowXl() {
  return useBelow(XL_BREAKPOINT);
}
