"use client";
import * as React from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import {
  Sidebar as SidebarRoot,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "../ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { cn } from "../../lib/utils";
import { OVERLINE_CLASS } from "./overline";
import { isNavPathActive } from "./navMatch";

export interface NavItem {
  title: string;
  path: string;
  icon: LucideIcon;
  /** Require exact pathname match. Useful for parent routes like `/admin`
   *  that should not stay active when a sub-route is open. */
  exact?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface AppSidebarProps {
  /** Brand mark shown in the header — usually a small colored tile with an icon. */
  brand: React.ReactNode;
  /** App name shown next to the brand mark. Screen-reader text only while a switcher
   *  fills `aboveNav`, and in the collapsed icon rail. */
  appName: string;
  /**
   * The workspace/tenant/asset switcher — rendered in the top row beside the brand
   * mark, in place of the visible app name (which stays as screen-reader text; ADR-0017).
   * Keep it borderless and one control high (a ghost button). `footer` is the wrong slot for those: it pins
   * them to the bottom of the rail. The wrapper clips overflow so the node cannot
   * blow out a narrow rail.
   *
   * Under `collapsible="icon"` the slot stays visible: the top row stacks, brand
   * mark above the slot, and each gets one icon-sized cell: 32px, or 44px under touch density (`useAppDensity() === "lg"`, the rail widens to match). The switcher
   * owns its compact variant — key it off `group-data-[collapsible=icon]` (e.g. an
   * `h-8 w-8` trigger, `h-11 w-11` under touch density, showing an initial or icon, with an `aria-label` naming the
   * current value) — and its popover must still portal.
   *
   * Because of that clip, anything that pops out of the slot (a switcher list, a
   * menu) MUST render through a portal — `Popover` / `DropdownMenu` fit. An
   * in-flow `absolute` panel is clipped at the slot edge and never visibly opens.
   */
  aboveNav?: React.ReactNode;
  /** Top-level items rendered above any groups. */
  topItems?: NavItem[];
  /** Collapsible groups, rendered in order. */
  groups?: NavGroup[];
  /** Items rendered at the bottom of the scroll area (above the footer). */
  bottomItems?: NavItem[];
  /** Anything to render in the pinned footer (e.g. settings link). Hidden under
   *  `collapsible="icon"` once collapsed — put anything the icon rail must keep in
   *  `bottomItems` (each row keeps its icon + tooltip) instead. */
  footer?: React.ReactNode;
  /** Current pathname — used to highlight active links. */
  pathname: string;
  /**
   * Render-prop for the link itself — lets the consumer plug in
   * `next/link`, `react-router-dom`'s `Link`, or a plain `<a>`.
   */
  renderLink: (item: NavItem, children: React.ReactNode) => React.ReactNode;
  /**
   * Passed straight to the `Sidebar` primitive. `"icon"` gives the icon rail,
   * in which nav labels collapse away and the per-item tooltip becomes each
   * item's only accessible name. Group labels (`NavGroup.label`) and the
   * `footer` are hidden in the collapsed rail; the `aboveNav` slot is not.
   */
  collapsible?: React.ComponentProps<typeof SidebarRoot>["collapsible"];
  /** Render the primitive's `<SidebarRail />` — the thin drag/click toggle strip. */
  rail?: boolean;
  /**
   * Persist collapsed-group state under this localStorage key. Pass `null` to
   * leave the groups uncontrolled (`defaultOpen`) instead — the right choice
   * when the shell lives in the app's root layout, where open/closed already
   * survives client navigation and only a hard reload resets it.
   */
  collapseStorageKey?: string | null;
}

function useCollapsedState(storageKey: string | null) {
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined" || storageKey === null) return {};
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  React.useEffect(() => {
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(collapsed));
    } catch {
      /* ignore quota / private-mode errors */
    }
  }, [collapsed, storageKey]);
  return [collapsed, setCollapsed] as const;
}

function NavRow({
  item,
  isActive,
  renderLink,
}: {
  item: NavItem;
  isActive: boolean;
  renderLink: AppSidebarProps["renderLink"];
}) {
  return (
    <SidebarMenuItem>
      {/* The icon and the label are direct children of the rendered link, not
          wrapped in a positioning span: `SidebarMenuButton` already lays them
          out, and its `[&>svg]` / `[&>span:last-child]` selectors — which drive
          icon sizing and label truncation in the icon rail — only reach one
          level down. */}
      <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
        {renderLink(
          item,
          <>
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.title}</span>
          </>,
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar({
  brand,
  appName,
  aboveNav,
  topItems = [],
  groups = [],
  bottomItems = [],
  footer,
  pathname,
  renderLink,
  collapsible,
  rail = false,
  collapseStorageKey = "sidebar-collapsed-groups",
}: AppSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsedState(collapseStorageKey);
  const toggleGroup = (label: string) =>
    setCollapsed((prev) => ({ ...prev, [label]: !prev[label] }));
  const persist = collapseStorageKey !== null;

  return (
    <SidebarRoot collapsible={collapsible} className="border-r border-border">
      {/* One borderless top row (ADR-0017): the brand mark, then the switcher in
          `aboveNav` — or the app name when there is none. In the collapsed icon
          rail the row stacks so the brand mark and the switcher each get one
          icon-sized cell. */}
      <SidebarHeader className="h-12 flex-row items-center gap-2 overflow-hidden px-2 py-0 group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:py-2">
        <div className="shrink-0">{brand}</div>
        {aboveNav ? (
          <>
            <span className="sr-only">{appName}</span>
            <div className="min-w-0 flex-1 overflow-hidden group-data-[collapsible=icon]:flex-none">{aboveNav}</div>
          </>
        ) : (
          <span className="truncate font-semibold group-data-[collapsible=icon]:sr-only">{appName}</span>
        )}
      </SidebarHeader>

      <SidebarContent>
        {topItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {topItems.map((item) => (
                  <NavRow
                    key={item.path}
                    item={item}
                    isActive={isNavPathActive(pathname, item)}
                    renderLink={renderLink}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {groups.map((group) => {
          const hasActiveChild = group.items.some((item) => isNavPathActive(pathname, item));
          return (
            <Collapsible
              key={group.label}
              className="group/collapsible"
              // Controlled only while persisting. With `collapseStorageKey={null}`
              // there is no stored state to drive `open` from, so the group runs
              // uncontrolled and open/closed lives in the Collapsible itself.
              {...(persist
                ? {
                    open: !collapsed[group.label],
                    onOpenChange: () => toggleGroup(group.label),
                  }
                : { defaultOpen: true })}
            >
              <SidebarGroup>
                <SidebarGroupLabel asChild>
                  <CollapsibleTrigger className={cn(OVERLINE_CLASS, "group/label flex w-full select-none items-center justify-between text-sidebar-muted-foreground transition-colors hover:text-[hsl(var(--sidebar-muted-foreground,var(--foreground)))]")}>
                    <span
                      className={cn(
                        hasActiveChild &&
                          "group-data-[state=closed]/collapsible:text-sidebar-primary",
                      )}
                    >
                      {group.label}
                    </span>
                    {/* Quiet label (ADR-0016): the chevron shows on hover / keyboard focus only. */}
                    <ChevronRight className="h-3.5 w-3.5 opacity-0 transition-[opacity,transform] duration-200 group-hover/label:opacity-100 group-focus-visible/label:opacity-100 group-data-[state=open]/collapsible:rotate-90" />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.map((item) => (
                        <NavRow
                          key={item.path}
                          item={item}
                          isActive={isNavPathActive(pathname, item)}
                          renderLink={renderLink}
                        />
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}

        {bottomItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {bottomItems.map((item) => (
                  <NavRow
                    key={item.path}
                    item={item}
                    isActive={isNavPathActive(pathname, item)}
                    renderLink={renderLink}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {footer && (
        <SidebarFooter className="mt-auto border-t p-4 group-data-[collapsible=icon]:hidden">
          {footer}
        </SidebarFooter>
      )}

      {rail && <SidebarRail />}
    </SidebarRoot>
  );
}
