import * as React from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { Home, Search, Settings } from "lucide-react";
import { PhoneFrame, PhoneShell, type BottomNavItem } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ArchetypeEntry } from "./registry";

/**
 * The gallery's phone surface (ADR-0019). `#/phone/<slug>` renders outside
 * `AppShell`, inside `PhoneShell`, exactly like a consumer's phone route group;
 * `PhoneDevice` shows that route in a 390x844 iframe so the desktop gallery
 * browses it at phone width. `check:viewports` visits `#/phone/<slug>` directly.
 */

const NAV_ITEMS: BottomNavItem[] = [
  { title: "Home", path: "/", icon: Home },
  { title: "Search", path: "/search", icon: Search },
  { title: "Settings", path: "/settings", icon: Settings },
];

/** `?nav=full`: as many items as fit a phone, with long labels, plus "More". */
const FULL_NAV: BottomNavItem[] = ["Behandlungsübersicht", "Terminvereinbarung", "Kostenvoranschläge", "Nachrichtenverlauf", "Befunddokumente"].map(
  (title, i) => ({ title, path: `/${i || ""}`, icon: [Home, Search, Settings][i % 3]! }),
);

const noop = () => {};

function Rows({ n }: { n: number }) {
  return (
    <ul className="space-y-3">
      {Array.from({ length: n }, (_, i) => (
        <li key={i} className="rounded-lg border bg-card p-4 text-sm">
          <div className="font-medium">Lot {1040 + i}</div>
          <div className="text-muted-foreground">Box A-{i + 1} · 12 items</div>
        </li>
      ))}
    </ul>
  );
}

/** Scroll mode: a long body scrolls between the sticky header and the action bar above the nav. */
function PhoneFrameScrollDemo(): React.ReactElement {
  return (
    <PhoneFrame
      title="Lot details"
      back={{ onBack: noop }}
      actions={{ primary: { label: "Save", onClick: noop }, secondary: { label: "Cancel", onClick: noop } }}
    >
      <div className="mb-4 flex gap-2">
        <Input aria-label="Find a lot" placeholder="Find a lot…" />
        <Button variant="outline">Scan</Button>
      </div>
      <Rows n={14} />
    </PhoneFrame>
  );
}

/** Owned mode: the frame fills the viewport above the nav; the page never scrolls. */
function PhoneFrameOwnedDemo(): React.ReactElement {
  return (
    <PhoneFrame
      title="Triage"
      viewport="owned"
      actions={{ primary: { label: "Keep", onClick: noop }, secondary: { label: "Skip", onClick: noop } }}
    >
      <div className="flex h-full items-center justify-center rounded-xl border bg-card text-sm text-muted-foreground">
        One card fills the viewport
      </div>
    </PhoneFrame>
  );
}

/** PhoneFrame's own demos, routed like phone archetypes (`#/phone/<slug>`). */
export const PHONE_FRAME_DEMOS: Record<string, React.ComponentType> = {
  "phone-frame": PhoneFrameScrollDemo,
  "phone-frame-owned": PhoneFrameOwnedDemo,
};

/** `#/phone/:slug` — a phone-page archetype demo or a PhoneFrame demo inside PhoneShell. */
export function PhoneRoute({ archetypes }: { archetypes: ArchetypeEntry[] }): React.ReactElement {
  const { slug = "" } = useParams();
  const fullNav = useSearchParams()[0].get("nav") === "full";
  const Demo = archetypes.find((a) => a.slug === slug && a.kind === "phone-page")?.Demo ?? PHONE_FRAME_DEMOS[slug];
  if (!Demo) return <Navigate to="/" replace />;
  return (
    <PhoneShell
      nav={{
        items: fullNav ? FULL_NAV : NAV_ITEMS,
        moreItems: fullNav ? NAV_ITEMS : undefined,
        pathname: "/",
        renderLink: (item, children) => (
          <a href="#" onClick={(e) => e.preventDefault()} className="flex flex-1" aria-label={item.title}>
            {children}
          </a>
        ),
      }}
    >
      <React.Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading demo…</div>}>
        <Demo />
      </React.Suspense>
    </PhoneShell>
  );
}

/** The standard phone-demo state vocabulary (docs/archetypes/README.md): every phone-page archetype's gallery page shows these. A demo that ignores `?state=` renders its default. */
export const PHONE_STANDARD_STATES = [
  { state: "loading", label: "loading" },
  { state: "empty", label: "empty" },
  { state: "error", label: "error" },
];

/** Archetype-specific extra states, additive to the standard ones, via the route's `?state=` query. */
export const PHONE_EXTRA_STATES: Record<string, { state: string; label: string }[]> = {
  "phone-decision-queue": [
    { state: "last", label: "last card" },
    { state: "undo", label: "undo available" },
  ],
  "phone-status-overview": [
    { state: "steps", label: "real steps, line above the title" },
    { state: "steps&brand=clinic", label: "the same in a project's brand" },
  ],
  "phone-detail-stack": [{ state: "line&brand=clinic", label: "line above the title, in a project's brand" }],
  "phone-task-form": [
    { state: "decision", label: "a decision" },
    { state: "decision&brand=clinic", label: "a decision in a project's brand" },
  ],
};

/** A phone route shown at phone width (390x844) inside the desktop gallery. */
export function PhoneDevice({ slug, label, state }: { slug: string; label?: string; state?: string }): React.ReactElement {
  return (
    <figure className="space-y-2">
      {label && <figcaption className="text-xs text-muted-foreground">{label}</figcaption>}
      <iframe
        title={`${slug} at phone width`}
        src={`#/phone/${slug}${state ? `?state=${state}` : ""}`}
        width={390}
        height={844}
        className="rounded-[2rem] border-8 border-foreground/80 bg-background"
      />
    </figure>
  );
}

/** Layout-prim page: PhoneFrame's two viewport modes, side by side at phone width. */
export function PhoneFrameLayoutDemo(): React.ReactElement {
  return (
    <div className="flex flex-wrap gap-6">
      <PhoneDevice slug="phone-frame" label='viewport="scroll" (default): body scrolls, bar pinned above BottomNav' />
      <PhoneDevice slug="phone-frame-owned" label='viewport="owned": no page scroll' />
    </div>
  );
}
