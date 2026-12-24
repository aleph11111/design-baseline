import * as React from "react";
import { BottomNav } from "./BottomNav";
import { cn } from "../../lib/utils";
import { ControlDensityProvider } from "../ui/toolbar-band";

export interface PhoneShellProps {
  /** The route group's `BottomNav` — the shipped nav, rendered as-is. */
  nav: React.ComponentProps<typeof BottomNav>;
  /** The routed phone page: exactly one `kind: "phone-page"` archetype. */
  children: React.ReactNode;
}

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
 */
export function PhoneShell({ nav, children }: PhoneShellProps) {
  return (
    <ControlDensityProvider density="touch">
      <div
        data-slot="phone-shell"
        className={cn(
          "[--phone-nav-h:calc(3.5rem+env(safe-area-inset-bottom))]",
          "flex min-h-dvh flex-col bg-surface-page",
          "pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[var(--phone-nav-h)] pl-[env(safe-area-inset-left)]",
        )}
      >
        {children}
        <BottomNav
          {...nav}
          className="md:flex h-[var(--phone-nav-h)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"
        />
      </div>
    </ControlDensityProvider>
  );
}
