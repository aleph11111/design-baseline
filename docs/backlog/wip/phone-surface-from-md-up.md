---
area: archetypes
opened: 2026-12-24
status: ready
model: opus
model_reason: "amends the phone surface contract and the device checks"
value: normal
conventional_hours: 12
conventional_hours_by: agent
depends_on: [phone-header-surface-and-attention]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# Phone surface layout from the md breakpoint up

## Context

`PhoneShell` keeps `BottomNav` at the bottom at every width and stretches its content across a desktop window. ADR 0020 §5 fixes that from `md` up (package B5). It reaches every phone surface on its next version bump, brickshop-manager and controlling-app included. ADR 0019 and the `phone-task-form` contract still say a phone route is not rendered at desktop widths, and `scripts/check-viewports.mjs` checks phone pages at the phone device only.

## What to do

- [x] Render the navigation at the top from `md`, in the header surface, with the same items, landmark and link contract.
- [x] Centre the content at 1040px at most.
- [x] `phone-status-overview`: two columns from `md`, source order unchanged.
- [x] Forms and threads: one column, 640px at most.
- [x] Keep the pinned action bar and the full-viewport archetypes correct without a bottom nav.
- [x] Check every phone page at 768, 1280 and 1920px in `scripts/check-viewports.mjs`.
- [x] Add the amendment to ADR 0019 and correct the phone contracts.
- [x] Add a gallery demo in the behandlungskompass palette covering the brand roles, the lead, the path and the phone header.
- [x] Bump `package.json` and the MANIFEST entries.

## Acceptance

- Below `md` every existing phone baseline is unchanged.
- `npm run check:viewports` exits 0 with every phone page checked at 768, 1280 and 1920px.
- At 1920px the phone content column measures 1040px and a form column at most 640px.
- The document order of the status cards is unchanged in the two-column layout.
- Exactly one navigation landmark is exposed at every width.

## Related

- [[phone-header-surface-and-attention]] — must ship first: the top navigation sits in the new header surface
- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — Two surfaces
- [[phone-surface-device-policy]]
