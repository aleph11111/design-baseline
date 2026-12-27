import * as React from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import {
  BarChart3,
  Bell,
  Box,
  ChevronsUpDown,
  CircleUser,
  TextSearch,
  FileText,
  LayoutDashboard,
  Loader,
  ListTree,
  MessageSquareWarning,
  Printer,
  Receipt,
  Settings,
  TextCursorInput,
  UploadCloud,
  type LucideIcon,
} from "lucide-react";
import {
  AppHeader,
  AppShell,
  AppSidebar,
  ThemeToggle,
  type NavGroup,
  type NavItem,
} from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSidebar } from "@/components/ui/sidebar";
import { useAppDensity } from "@/components/ui/toolbar-band";
import { cn } from "@/lib/utils";
import { ARCHETYPES, findArchetype, type ArchetypeEntry } from "./registry";
import { LAYOUT_PRIMS, findLayoutPrim, type LayoutPrim } from "./layout-demos";
import { PHONE_EXTRA_STATES, PHONE_STANDARD_STATES, PhoneDevice, PhoneRoute } from "./phone-demos";

// Safe lucide icons (all proven to resolve via the existing demos).
const ICON_BY_SLUG: Record<string, LucideIcon> = {
  "list-with-detail": FileText,
  "form-page": FileText,
  "detail-overview": FileText,
  "settings-table": Settings,
  "crud-dialog": Box,
  "grouped-list": FileText,
  "matrix-grid": BarChart3,
  "tabbed-settings": Settings,
  "settings-sections": Settings,
  "analytics-dashboard": BarChart3,
  "import-wizard": UploadCloud,
  "feed-inbox": Bell,
  "kanban-board": LayoutDashboard,
  "skeleton-loader": Loader,
  "raw-textarea": TextCursorInput,
  "entity-circle": CircleUser,
  "native-browser-dialog": MessageSquareWarning,
  "raw-combobox": TextSearch,
  "print-statement": Printer,
  "structure-builder": ListTree,
  "editable-table": TextCursorInput,
  "transaction-document": Receipt,
};

function toNavItem(a: ArchetypeEntry): NavItem {
  return { title: a.displayName, path: `/a/${a.slug}`, icon: ICON_BY_SLUG[a.slug] ?? FileText };
}

const PAGES = ARCHETYPES.filter((a) => a.kind === "page");
const DIALOGS = ARCHETYPES.filter((a) => a.kind === "dialog");
const COMPONENTS = ARCHETYPES.filter((a) => a.kind === "component");
// Phone-surface pages (ADR-0019): shown at phone width inside PhoneShell.
const PHONE_PAGES = ARCHETYPES.filter((a) => a.kind === "phone-page");
// Anything the MANIFEST labels with a kind the shell doesn't know about gets
// its own group instead of vanishing from the navigation.
const OTHER = ARCHETYPES.filter(
  (a) => !["page", "dialog", "component", "phone-page"].includes(a.kind),
);

const NAV_GROUPS: NavGroup[] = [
  { label: "Page archetypes", items: PAGES.map(toNavItem) },
  ...(PHONE_PAGES.length
    ? [{ label: "Phone archetypes", items: PHONE_PAGES.map(toNavItem) }]
    : []),
  ...(DIALOGS.length
    ? [{ label: "Dialog archetypes", items: DIALOGS.map(toNavItem) }]
    : []),
  ...(COMPONENTS.length
    ? [{ label: "Component archetypes", items: COMPONENTS.map(toNavItem) }]
    : []),
  ...(OTHER.length ? [{ label: "Other archetypes", items: OTHER.map(toNavItem) }] : []),
  {
    label: "Layout & molecules",
    items: LAYOUT_PRIMS.map((p) => ({
      title: p.displayName,
      path: `/l/${p.slug}`,
      icon: Box,
    })),
  },
];

const TOP_ITEMS: NavItem[] = [
  { title: "Overview", path: "/", icon: LayoutDashboard },
];

// ---------------------------------------------------------------------------

function ArchetypeInfoBar({ a }: { a: ArchetypeEntry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          {a.displayName}
        </h1>
        <Badge variant="secondary">Archetype {a.key}</Badge>
        <Badge variant="outline">v{a.version}</Badge>
      </div>
      <code className="min-w-0 break-all text-xs text-muted-foreground">{a.spec}</code>
    </div>
  );
}

function ArchetypePage() {
  const { slug } = useParams();
  const a = findArchetype(slug);
  if (!a) return <Navigate to="/" replace />;
  // A phone page renders inside PhoneShell, never AppShell: show its phone route at phone width.
  if (a.kind === "phone-page")
    return (
      <div className="flex flex-wrap gap-6">
        <PhoneDevice slug={a.slug} label="default" />
        {[...PHONE_STANDARD_STATES, ...(PHONE_EXTRA_STATES[a.slug] ?? [])].map((v) => (
          <PhoneDevice key={v.state} slug={a.slug} state={v.state} label={v.label} />
        ))}
      </div>
    );
  const Demo = a.Demo;
  return (
    // The info bar lives in the header slot (full-bleed); AppShell's <main>
    // owns the inset, so the demo renders directly — exactly like a real page.
    <React.Suspense
      fallback={
        <div className="text-sm text-muted-foreground">Loading demo…</div>
      }
    >
      <Demo />
    </React.Suspense>
  );
}

function LayoutPrimInfoBar({ p }: { p: LayoutPrim }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          {p.displayName}
        </h1>
        <Badge variant="outline">Layout primitive</Badge>
      </div>
      <code className="text-xs text-muted-foreground">@/components/layout</code>
    </div>
  );
}

function LayoutPrimPage() {
  const { slug } = useParams();
  const p = findLayoutPrim(slug);
  if (!p) return <Navigate to="/" replace />;
  const Demo = p.Demo;
  return <Demo />;
}

function Overview() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">design-baseline</h1>
        <p className="text-sm text-muted-foreground">
          The fleet's shared design language: shadcn/ui + Tailwind 4 tokens, a
          sidebar-and-header shell, and a set of page-shape{" "}
          <strong className="font-medium text-foreground">archetypes</strong>.
          Each archetype below is rendered from its real reference primitives —
          this is exactly what a project gets when it adopts the baseline.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ARCHETYPES.map((a) => (
          <Link
            key={a.slug}
            to={`/a/${a.slug}`}
            className="rounded-lg border bg-card p-4 shadow-sm transition-colors hover:bg-accent"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                {a.displayName}
              </span>
              <span className="flex items-center gap-1.5">
                {a.broken && <Badge variant="destructive">demo missing</Badge>}
                <Badge variant="secondary">{a.key}</Badge>
              </span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {a.kind} · v{a.version}
            </div>
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Vocabulary is pinned in <code>docs/TAXONOMY.md</code>. This gallery is a
        donor-dev harness — it is not shipped to target projects.
      </p>
    </div>
  );
}

const WORKSPACES = ["Acme GmbH", "Globex", "Initech"];

// Living demo of the `aboveNav` slot's canonical case. The slot clips overflow, so
// the list renders through Popover's portal instead of an in-flow absolute panel.
// In the collapsed icon rail the slot is one 32px cell, so the trigger switches to
// a compact variant (the workspace's initial) and the list opens to the right.
function DemoSwitcher(): React.ReactElement {
  const [value, setValue] = React.useState(WORKSPACES[0]);
  const [open, setOpen] = React.useState(false);
  const { state, isMobile } = useSidebar();
  const rail = state === "collapsed" && !isMobile;
  const touch = useAppDensity() === "lg"; // the rail cell is 44px under touch density
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Workspace: ${value}`}
          className={cn("w-full justify-between px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0", touch ? "group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-11" : "group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8")}
        >
          <span className="truncate group-data-[collapsible=icon]:hidden">{value}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50 group-data-[collapsible=icon]:hidden" />
          <span aria-hidden className="hidden font-semibold group-data-[collapsible=icon]:inline">
            {value?.charAt(0)}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent side={rail ? "right" : "bottom"} align="start" className="w-56 p-0">
        <Command>
          <CommandInput placeholder="Find workspace…" />
          <CommandList>
            <CommandGroup>
              {WORKSPACES.map((w) => (
                <CommandItem
                  key={w}
                  value={w}
                  onSelect={() => {
                    setValue(w);
                    setOpen(false);
                  }}
                >
                  {w}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function Gallery(): React.ReactElement {
  const { pathname } = useLocation();
  const active = ARCHETYPES.find((a) => pathname === `/a/${a.slug}`);
  const activePrim = LAYOUT_PRIMS.find((p) => pathname === `/l/${p.slug}`);
  const title = active?.displayName ?? activePrim?.displayName ?? "design-baseline";

  // The phone surface's route group: outside AppShell, like a consumer's phone routes.
  if (pathname.startsWith("/phone/")) {
    return (
      <Routes>
        <Route path="/phone/:slug" element={<PhoneRoute archetypes={ARCHETYPES} />} />
      </Routes>
    );
  }

  return (
    <AppShell
      sidebar={
        <AppSidebar
          appName="design-baseline"
          brand={
            <div className="rounded-md bg-primary p-1 text-primary-foreground">
              <Box className="h-6 w-6" />
            </div>
          }
          aboveNav={<DemoSwitcher />}
          collapsible="icon"
          rail
          topItems={TOP_ITEMS}
          groups={NAV_GROUPS}
          pathname={pathname}
          renderLink={(item, children) => <Link to={item.path}>{children}</Link>}
        />
      }
      header={
        <>
          <AppHeader title={title} right={<ThemeToggle />} />
          {active && <ArchetypeInfoBar a={active} />}
          {activePrim && <LayoutPrimInfoBar p={activePrim} />}
        </>
      }
    >
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/a/:slug" element={<ArchetypePage />} />
        <Route path="/l/:slug" element={<LayoutPrimPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
