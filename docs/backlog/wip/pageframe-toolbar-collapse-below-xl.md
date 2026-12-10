---
area: layout
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# PageFrame toolbar band collapses into the filter sheet below xl

## Context

Design-baseline gap found in controlling-app ticket `phone-surface-reporting`. At the tablet device (1180px, touch; `tablet` in `src/testing/devices.mjs`) a desktop toolbar band with many inline filters trips the `toolbarRows` invariant (`src/testing/invariants.mjs:522`) because the expanded sidebar rail leaves about 720px for the work surface. `src/components/layout/ToolbarBand.tsx` collapses filters into the filter sheet only below `md` (`useIsMobile`, `src/hooks/use-mobile.ts`, 768px) or past `MAX_INLINE_FIELDS = 4` fields, which is a count, not a width, so 4 inline joined-label fields still overflow about 720px. The operator wants the band to collapse its filters into the filter sheet below the `xl` breakpoint (narrow work-surface widths, touch tablets included), as it already does under `md`; at `xl` and wider nothing changes.

Repro: controlling-app `/admin/audit` (`frontend/src/app/admin/audit/page.tsx`: 4 `FilterSelect`s plus Von/Bis `NativeField`) at the tablet device. controlling-app currently skips it in `frontend/tests/visual/routes.ts` (`tabletSkip: toolbar-band-collapse-below-xl`) until this ships.

Caveat found while filing: on current `origin/main` the desktop branch of `ToolbarBand` is `flex-nowrap` inside a `ScrollCue` (#913), so re-run the repro first; the `toolbarRows` failure may now come from the joined-label grid rather than a wrapping flex row.

## What to do

- [ ] Reproduce `toolbarRows` at the 1180px `tablet` device with a `PageFrame` band of 4 inline joined-label fields on current `main` before editing, and note the actual cause in the PR.
- [ ] In `src/components/layout/ToolbarBand.tsx`, switch to the filter-sheet band (the `MobileBand` path, or the existing overflow `FilterSheet` with all fields moved in) below the `xl` breakpoint by viewport width, not only below `md`; fix at this shared primitive, since every `PageFrame` and `SettingsTableBody` band renders through it.
- [ ] Reuse one breakpoint hook next to `useIsMobile` (`src/hooks/use-mobile.ts`) rather than inlining a second `matchMedia`; keep its jsdom guard (no `matchMedia`).
- [ ] Update `docs/STYLE.md` "Toolbar field labels" and `docs/PLACEMENT.md` "The page frame" toolbar-band row to state the sheet collapse below `xl`, and add a gallery demo of the 4-field band collapsed at tablet width (living-demos convention).
- [ ] Add a `ToolbarBand`/`PageFrame` test and extend `scripts/check-viewports.mjs` coverage so the `tablet` device and the 1024 sweep point no longer report `toolbarRows` for a 4-field band; bump `package.json` and add the matching `CHANGELOG.md` entry (`scripts/verify-package-version.mjs`).

## Acceptance

- At the 1180px touch tablet device a `PageFrame` band with 4 inline fields renders one row or the filter-sheet trigger, and `checkPageInvariants` reports no `toolbarRows` failure.
- At `xl` and wider the band renders unchanged: inline fields up to `MAX_INLINE_FIELDS`, the rest in the sheet as today.
- Below `xl`, every `kind: page` archetype that renders a toolbar band reaches its filters through the sheet, not only the one demo.
- The `desk27` and `laptop14` pixel baselines under `tests/screenshots/` are unchanged.

## Related

- [[pageframe-mobile-filter-sheet]] — the below-`md` sheet this extends
- [[pageframe-toolbar-overflow-collapse-rule]] — the count-based desktop cap (`MAX_INLINE_FIELDS`)
- [[device-triad-narrow-laptop-width-sweep]] — expected `toolbarRows` at 1024
- [[combobox-field-toolbar-joined-label]] — open ticket touching the same joined-label toolbar row
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — work surface vs phone surface
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — touch keeps 44pt
