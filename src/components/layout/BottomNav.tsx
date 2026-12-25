import * as React from "react";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { cn } from "../../lib/utils";
import { OVERLINE_CLASS } from "./overline";
import { isNavPathActive } from "./navMatch";
import type { NavItem } from "./Sidebar";
import { useLabels } from "../../lib/labels";

/** A `NavItem`, so one route list feeds `<AppSidebar>` and `<BottomNav>` alike. */
export interface BottomNavItem extends NavItem {
  /** @deprecated Use `exact` — `end` is react-router's name for the same flag. */
  end?: boolean;
}

interface BottomNavProps {
  items: readonly BottomNavItem[];
  /** Current pathname — used to highlight the active link. */
  pathname: string;
  /**
   * Render-prop for the link itself — lets the consumer plug in `next/link`,
   * `react-router-dom`'s `NavLink`/`Link`, or a plain `<a>`. Mirrors the
   * `renderLink` contract on `<AppSidebar>` / `<SectionNavShell>` so a project
   * wires every nav the same way.
   */
  renderLink: (item: BottomNavItem, children: React.ReactNode) => React.ReactNode;
  /** Items rendered inside the "more" sheet. Omit to hide the more trigger. */
  moreItems?: readonly BottomNavItem[];
  moreLabel?: string;
  /** Accessible name for the nav landmark. */
  navLabel?: string;
  /** Accessible name for the more-trigger button. Independent of `moreLabel`. */
  moreMenuLabel?: string;
  /** Extra classes for the nav bar (merged last). `PhoneShell` uses it to keep the
   *  bar visible at every width and to own its height and safe-area insets. */
  className?: string;
  /** Inline custom properties for the bar. `PhoneShell` sets the header surface's roles with it. */
  style?: React.CSSProperties;
}

function NavCell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 min-w-0 flex items-stretch justify-stretch [&>*]:min-w-0 md:flex-initial md:last:has-[>button]:shrink-0">{children}</div>
  );
}

// From `md` the bar only shows as `PhoneShell`'s top row: icon beside the
// label, the active item a filled pill.
const linkClass = (isActive: boolean) =>
  cn(
    "flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium",
    "md:min-h-11 md:flex-row md:gap-2 md:rounded-md md:px-3 md:text-sm md:hover:bg-accent",
    "text-muted-foreground hover:text-foreground transition-colors",
    isActive && "text-primary md:bg-primary md:text-primary-foreground md:hover:bg-primary md:hover:text-primary-foreground",
  );

export function BottomNav({
  items,
  pathname,
  renderLink,
  moreItems,
  moreLabel: moreLabelProp,
  navLabel: navLabelProp,
  moreMenuLabel: moreMenuLabelProp,
  className,
  style,
}: BottomNavProps) {
  const L = useLabels();
  const moreMenuLabel = moreMenuLabelProp ?? L.openMoreMenu;
  const navLabel = navLabelProp ?? L.bottomNav;
  const moreLabel = moreLabelProp ?? L.more;
  const [open, setOpen] = useState(false);

  return (
    <nav
      aria-label={navLabel}
      style={style}
      className={cn("fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-border bg-background flex", className)}
    >
      {items.map((item) => (
        <NavCell key={item.path}>
          {renderLink(
            item,
            <span className={linkClass(isNavPathActive(pathname, item))}>
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="truncate max-w-full px-1">{item.title}</span>
            </span>,
          )}
        </NavCell>
      ))}
      {moreItems && moreItems.length > 0 && (
        <NavCell>
          <Sheet open={open} onOpenChange={setOpen}>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={moreMenuLabel}
              aria-expanded={open}
              className={linkClass(open)}
            >
              <MoreHorizontal className="h-5 w-5 shrink-0" />
              <span className="truncate">{moreLabel}</span>
            </button>
            <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto p-0">
              <SheetHeader className="px-4 py-3 border-b border-border text-left">
                <SheetTitle className={OVERLINE_CLASS}>
                  {moreLabel}
                </SheetTitle>
              </SheetHeader>
              <ul className="py-2">
                {moreItems.map((item) => (
                  <li key={item.path}>
                    <SheetClose asChild>
                      <span>
                        {renderLink(
                          item,
                          <span
                            className={cn(
                              "flex items-center gap-3 px-4 py-3 text-base",
                              isNavPathActive(pathname, item)
                                ? "text-primary bg-accent"
                                : "text-foreground hover:bg-accent",
                            )}
                          >
                            <item.icon className="h-5 w-5" />
                            <span>{item.title}</span>
                          </span>,
                        )}
                      </span>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </NavCell>
      )}
    </nav>
  );
}
