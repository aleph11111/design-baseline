---
area: layout
opened: 2026-12-10
status: ready
value: normal
model: sonnet
model_reason: "scoped change in one component with an established collapse path (MobileBand/FilterSheet) and a stated threshold"
conventional_hours: 4
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# ToolbarBand collapses filters into the sheet below xl

## Context

Found in controlling-app (phone-surface-reporting): at the tablet device (1180px, touch) a desktop toolbar band with many inline filters fails the `toolbarRows` invariant (`src/testing/invariants.mjs:522`, "desktop toolbar wraps onto more than one row"), because the expanded sidebar rail leaves ~720px of work-surface width. `ToolbarBand` (`src/components/layout/ToolbarBand.tsx`) only switches to its filter-sheet `MobileBand` when `useIsMobile()` is true (viewport < 768px, `src/hooks/use-mobile.ts`); at 768–1279px it renders the desktop row with up to `MAX_INLINE_FIELDS` (4) inline fields, a count-based cap that ignores available width. Repro: controlling-app `/admin/audit` (`frontend/src/app/admin/audit/page.tsx`: 4 `FilterSelect`s + Von/Bis `NativeField`) at tablet; controlling-app currently skips it via `tabletSkip: toolbar-band-collapse-below-xl` in `frontend/tests/visual/routes.ts` — remove that skip once this ships and the consumer bumps `design-baseline`.

## What to do

- [ ] In `ToolbarBand`, render the `MobileBand` filter-sheet layout (all toolbar fields into `FilterSheet`, `filterSummary` + count beside the trigger) when the viewport is below the `xl` breakpoint (1280px), not only below `md`; at `xl` and up keep the current desktop row with the `MAX_INLINE_FIELDS` cap. Fix at the shared `ToolbarBand`, which every `PageFrame` shell renders through, not per consumer page.
- [ ] Add the below-`xl` breakpoint to the existing media-query hook in `src/hooks/use-mobile.ts` (e.g. a width parameter or sibling hook) instead of a second `matchMedia` implementation; keep `useIsMobile`'s 768px behavior unchanged for its other callers.
- [ ] Add a `ToolbarBand` / `PageFrame` test asserting the filter sheet trigger renders (and no inline `[data-joined-label]` fields) at a 1180px viewport, and that a band at 1280px still renders up to `MAX_INLINE_FIELDS` inline.
- [ ] Update the toolbar-band rule in `docs/STYLE.md` "Toolbar field labels" and `docs/PLACEMENT.md` "The page frame" (both currently describe the collapse as below `md` plus the 4-field cap) to say the sheet collapse also applies below `xl`.
- [ ] If the gallery demos or `npm run screenshots` baselines at the tablet device change, review the PNG diff and run `npm run screenshots:update`; add a gallery demo band with 6 fields so `npm run check:viewports` exercises the case at tablet.
- [ ] Bump `package.json` from `0.101.0` to the next version with a matching `CHANGELOG.md` entry (`scripts/verify-package-version.mjs` is a `pretest`).

## Acceptance

- At a 1180px viewport a `ToolbarBand` with 6 scoping fields shows the filter-sheet trigger and no inline filter fields, and the `toolbarRows` invariant passes in `npm run check:viewports` at the tablet device.
- At 1280px and above the band is unchanged: up to `MAX_INLINE_FIELDS` fields render inline and the rest collapse into the sheet.
- Below 768px the phone band is unchanged, and no other caller of `useIsMobile` changes behavior.
- Every `kind: page` archetype that renders a toolbar through `PageFrame` gets the below-`xl` collapse with no per-archetype code.
- `npm test` passes after the version bump and `npx tsc --noEmit` reports no errors.

## Related

- [[pageframe-toolbar-overflow-collapse-rule]] — shipped the count cap (`MAX_INLINE_FIELDS`) and desktop sheet this extends with a width threshold.
- [[code-health-toolbar-band-extract-from-pageframe]] — extracted `ToolbarBand.tsx`, the file this changes.
- [[pageframe-mobile-filter-sheet]] — built the `FilterSheet` / `MobileBand` reused here.
- [[tablet-touch-fails-44pt-tap-targets]] — prior tablet-device fix in the same viewport check.
- [[combobox-field-toolbar-joined-label]] — open sibling touching toolbar band joined labels; adjacent, no ordering.
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model that owns the existing below-`md` collapse.
- [src/components/layout/ToolbarBand.tsx](/src/components/layout/ToolbarBand.tsx) — file to change.
