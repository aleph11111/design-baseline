import * as React from "react";
import { BottomNav } from "./BottomNav";
import { headerInk, PHONE_COLUMN } from "./PhoneFrame";
import { cn } from "../../lib/utils";
import { useIsMobile } from "../../hooks/use-mobile";
import { useLabels } from "../../lib/labels";
import { ControlDensityProvider } from "../ui/toolbar-band";

export interface PhoneShellProps {
  /** The route group's `BottomNav` — the shipped nav, rendered as-is. */
  nav: React.ComponentProps<typeof BottomNav>;
  /** The routed phone page: exactly one `kind: "phone-page"` archetype. */
  children: React.ReactNode;
}

// The nav is on the header surface only from `md` up: the shell sets these two
// roles there, so below `md` the nav keeps the page's own look.
const NAV_INK = headerInk("--phone-nav-fill", "--phone-nav-ink");

/**
 * The phone surface's route-group layout (ADR-0019): one column, the shipped
 * `BottomNav`, all four safe-area insets, no sidebar. The phone-surface twin
 * of `AppShell`. Its root carries `data-slot="phone-shell"`, the runtime
 * marker that tells a phone route from a work route.
 *
 * It owns `--phone-nav-h` (the nav's height plus the bottom inset) so
 * `PhoneFrame` pins its action bar above the nav, and pads the column by it so
 * content never scrolls under the nav. Control density is always touch: every
 * control that does not pick a size resolves to the 44pt step, at any width.
 *
 * From `md` up (ADR-0020 §5) the same nav is the top row of the header surface:
 * `--phone-nav-top` is its height there and `--phone-nav-h` is 0. With no nav
 * over the bottom inset, `--phone-edge` hands it to the frame, whose lowest part
 * pads itself by it, so nothing shows through under it. CSS places it, so server markup never jumps; its place in the document
 * follows the width so focus order matches what the eye sees.
 */
export function PhoneShell({ nav, children }: PhoneShellProps) {
  const L = useLabels();
  const navOnTop = !useIsMobile(true);
  const bar = (
    <BottomNav
      {...nav}
      navLabel={nav.navLabel ?? (navOnTop ? L.mainNav : undefined)}
      style={NAV_INK.turn}
      className={cn(
        "md:flex h-[var(--phone-nav-h)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]",
        "md:sticky md:inset-x-auto md:bottom-auto md:top-[env(safe-area-inset-top)] md:z-50 md:order-first md:h-[var(--phone-nav-top)] md:items-center md:gap-1 md:border-t-0 md:pb-0 md:text-foreground",
        PHONE_COLUMN,
      )}
    />
  );
  return (
    <ControlDensityProvider density="touch">
      <div
        data-slot="phone-shell"
        style={NAV_INK.keep}
        className={cn(
          "[--phone-nav-h:calc(3.5rem+env(safe-area-inset-bottom))] [--phone-nav-top:0px] [--phone-edge:0px]",
          "md:[--phone-nav-h:0px] md:[--phone-nav-top:3.5rem] md:[--phone-edge:env(safe-area-inset-bottom)]",
          "md:[--phone-nav-fill:var(--brand-header)] md:[--phone-nav-ink:var(--brand-header-foreground)]",
          "flex min-h-dvh flex-col bg-surface-page",
          "pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[var(--phone-nav-h)] pl-[env(safe-area-inset-left)]",
        )}
      >
        {navOnTop && bar}
        {children}
        {!navOnTop && bar}
      </div>
    </ControlDensityProvider>
  );
}
