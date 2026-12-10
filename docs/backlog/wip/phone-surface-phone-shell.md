---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 14
conventional_hours_by: agent
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
model: opus
model_reason: "two-surface model, a new MANIFEST kind and an amended hard rule are design decisions every phone archetype ticket builds on"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# Ship PhoneShell, PhoneFrame and the phone-page kind seam

## Context

Roadmap [[phone-surface-archetype-family]] splits the baseline into a work surface (`AppShell` + `PageFrame` + `kind: "page"` archetypes) and a phone surface (`PhoneShell` + `PhoneFrame` + `kind: "phone-page"` archetypes); see "Two layers" and "The phone-page kind" in `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`. This ticket owns the layout pair in `src/components/layout/` (export `design-baseline/layout`) and the kind seam, so each of the eight phone archetype tickets depends only on this one. The seam touches `docs/archetypes/MANIFEST.json`, `scripts/verify-manifest-versions.mjs`, `gallery/registry.ts`, `scripts/check-viewports.mjs` (line 20 filters `a.kind === "page"`) and `docs/RULES.md` hard rule 12.

`PhoneShell` is the route-group layout: single column, the shipped `src/components/layout/BottomNav.tsx` reused (not forked), all four safe-area insets, no sidebar, root marker `data-slot="phone-shell"` (how testing tells a phone route from a work route). `PhoneFrame` is the per-page frame rendered only by phone archetypes: header with back control and title, body, a sticky bottom action-bar slot (one primary, at most one secondary action) above `BottomNav` inside `env(safe-area-inset-bottom)`, plus a closed viewport-owning mode (no page-level scroll) chosen by the archetype for full-viewport shapes. Alternatives the spec rejects: one combined shell (every page would re-mount the nav), and phone archetypes through `PageFrame` (it assumes `AppShell`'s inset owner and breadcrumb row, ADR-0008).

## What to do

- [ ] Add `PhoneShell` and `PhoneFrame` under `src/components/layout/` and export both from `design-baseline/layout`; `PhoneShell` renders the existing `BottomNav`, no sidebar, root `data-slot="phone-shell"`, safe-area insets on all four sides.
- [ ] `PhoneFrame` slots: header (back control + title), body, action bar (one primary, at most one secondary), and a closed prop for the viewport-owning mode; content never scrolls under the bar or nav. Touch targets follow [[phone-tap-targets-touch-density-default]].
- [ ] MANIFEST accepts `kind: "phone-page"` (slug starts with `phone-`, same fields as a page entry); update `scripts/verify-manifest-versions.mjs` wherever it enumerates kinds.
- [ ] `gallery/registry.ts` renders each `phone-page` demo inside `PhoneShell` at phone width.
- [ ] `scripts/check-viewports.mjs` gains a second loop over `phone-page` entries at the `phone` device only, strict.
- [ ] Amend `docs/RULES.md` hard rule 12: a work-surface page renders exactly one `kind: "page"` shell, a phone-surface page exactly one `kind: "phone-page"` shell, and `PhoneFrame` is never imported by a page.
- [ ] Write `docs/adr/0019-phone-surface-two-surface-model.md` recording the work/phone two-surface model and add its line to `docs/adr/INDEX.md`.
- [ ] Name the phone family and the work/phone split in `docs/TAXONOMY.md` and `docs/CHOOSING-A-SURFACE.md`.
- [ ] Vitest for `PhoneShell` (marker, insets) and `PhoneFrame` (slots, viewport-owning mode).

## Acceptance

- `PhoneShell`'s root carries `data-slot="phone-shell"` and `PhoneFrame` shows its action bar above `BottomNav` at 390px while the body scrolls.
- A MANIFEST containing a `phone-page` fixture entry passes `npm run verify:manifest`.
- The gallery renders a `phone-page` demo inside `PhoneShell`, and `npm run check:viewports` covers `phone-page` entries at the phone device only.
- `PhoneFrame` in viewport-owning mode produces no page-level scroll, and no page file imports `PhoneFrame` directly.
- `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-archetype-family]]
- [[phone-tap-targets-touch-density-default]]
- [ADR-0008](/docs/adr/0008-one-page-frame-slot-owned-placement.md) — one PageFrame, slot-owned placement
- [spec](/docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md) — "Two layers" and "The phone-page kind"
