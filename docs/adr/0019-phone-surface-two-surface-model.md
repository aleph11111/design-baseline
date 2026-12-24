# 0019 — Two surfaces: a work surface and a phone surface

- **Status:** Accepted (§2 and §4 amended by [ADR 0020](0020-one-lead-per-page-character-per-app.md): the phone surface from `md` up)
- **Date:** 2026-12-10
- **Closes:** backlog `phone-surface-phone-shell` (roadmap `phone-surface-archetype-family`)
- **Amends:** `docs/RULES.md` hard rule 12 (one shell per page now names the surface it belongs to).
- **Respects:** [ADR 0008](0008-one-page-frame-slot-owned-placement.md) (one page frame, slot-owned placement) — the phone surface gets its own frame instead of bending `PageFrame`.

## Context

Every page archetype renders through `AppShell` + `PageFrame`, a desktop work surface that phones only have to keep readable. Three consumers (brickshop-manager `/mobile`, the behandlungskompass patient portal, controlling-app's planned reporting phone routes) instead build routes whose primary device is the phone: one column, a bottom nav, a back header, a pinned action bar. Each hand-rolls that chrome today (behandlungskompass `decision-form.tsx` builds its own action bar). Design spec: `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`, "Two layers" and "The phone-page kind".

## Decision

1. **Two surfaces, two layers each.** The work surface is `AppShell` (route-group layout) + `PageFrame` (per-page frame) + `kind: "page"` archetypes. The phone surface is `PhoneShell` + `PhoneFrame` + `kind: "phone-page"` archetypes. Both pairs ship from `design-baseline/layout`.
2. **`PhoneShell`** is the route-group layout: one column, the shipped `BottomNav` (not a fork; kept visible at every width), all four safe-area insets, no sidebar. Its root carries `data-slot="phone-shell"`, the runtime marker that tells a phone route from a work route. It owns `--phone-nav-h` (nav height plus the bottom inset).
3. **`PhoneFrame`** is the per-page frame, rendered only by phone archetypes, never imported by a page: a sticky header (back control, title), the body, and a sticky action bar above `BottomNav` with exactly one primary and at most one secondary action (typed), an inline error line, and pending on the button. A closed `viewport` prop (`"scroll"` | `"owned"`) lets a full-viewport archetype own the viewport so the page never scrolls; the archetype picks it, never the page.
4. **`kind: "phone-page"`** joins `page`, `component` and `dialog` in `MANIFEST.json`, with the same fields as a page entry. Its slug starts with `phone-`, and only its slug does (`verify:manifest` enforces both ways). The gallery renders phone pages on `#/phone/<slug>` inside `PhoneShell`, outside `AppShell`; `check:viewports` checks them at the phone device only, strict.
5. **Hard rule 12 names the surface:** a work-surface page renders exactly one `kind: "page"` shell, a phone-surface page exactly one `kind: "phone-page"` shell, and no page imports `PhoneFrame`.

## Rejected alternatives

- **One combined `PhoneShell`** that is both layout and per-page frame. The back control, title and action bar are per page; the nav and insets are per route group. Merged, every page re-mounts the nav.
- **Phone archetypes through `PageFrame`** with a phone mode. `PageFrame` assumes `AppShell`'s inset owner and breadcrumb row (ADR 0008), which a phone surface does not have.
- **A free `actionBar: ReactNode` slot.** It lets a page hand-build any bar again; the typed one-primary/one-secondary shape is the contract.

## Consequences

- Each phone archetype ticket adds only its MANIFEST entry, contract, primitives and demo; the kind seam is in place.
- `BottomNav` gains an optional `className` (merged last) so `PhoneShell` can own its height, insets and visibility without forking it.
- Lint (`pageShell` learns `phoneSurface`) and device policy (tablet device, the surface split in `checkPageInvariants`) ship in their own tickets.
