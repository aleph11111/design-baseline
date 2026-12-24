---
area: archetypes
opened: 2026-12-24
status: ready
model: opus
model_reason: "changes where the page title renders in two archetype contracts"
value: normal
conventional_hours: 16
conventional_hours_by: agent
depends_on: [brand-roles-today-as-fallback]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# One typed lead slot for grouped-list and detail-overview

## Context

ADR 0020 §2 gives a page one optional lead: a surface in `--primary` that holds the one thing that counts now. This slice (package B2) adds the layout primitive `LeadPanel` and a typed `lead` slot on `GroupedListShell` and `DetailOverviewShell`. The evidence is behandlungskompass: its practice home shows the next appointment, its treatment record shows the patient and the progress.

## What to do

- [x] Add `LeadPanel` to `src/components/layout/`: small line, title or headline number, free content, at most one action, radius `--radius-surface`, no colour or variant prop.
- [x] `GroupedListShell`: render `lead` between the page header and the section stack, outside the stack, so the toolbar band stays on the first card.
- [x] `DetailOverviewShell`: with `lead`, render the record's title, badges and actions inside the panel; the back link stays above it; the primary action stays inline and every other action goes to the `⋯` menu.
- [x] Render no lead when the shell is nested under a parent page.
- [x] Make focus rings and buttons visible on the filled surface.
- [x] State in both contracts what belongs in a lead (the one thing that counts now, never a collection of metrics) and update `docs/PLACEMENT.md`.
- [x] Add a demo state with a lead per archetype, checked at the four devices, with its own screenshot baselines.
- [x] Bump `package.json`, both contract versions and both MANIFEST entries.

## Acceptance

- The demo of each archetype renders with and without a lead at all four devices, and `npm run check:viewports` exits 0.
- The existing baselines of both archetypes are unchanged.
- A detail-overview page with a lead renders exactly one `h1`, inside the panel.
- A test shows the toolbar band still renders on the first section card when a grouped-list page has a lead.
- The focus ring on the panel measures at least 3:1 against the filled surface.

## Related

- [[brand-roles-today-as-fallback]] — must ship first: the panel reads its radius and display face from the new roles
- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [ADR-0008](/docs/adr/0008-one-page-frame-slot-owned-placement.md) — One page frame, slot-owned placement
