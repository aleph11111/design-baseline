---
area: ui
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "cause established (absolute-positioned 44px clear button over the input edge); scoped fix in one primitive plus a demo and check"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# SearchInput clear button overlaps the input at touch density

## Context

`SearchInput` (`src/components/ui/search-input.tsx`, trailing block ~line 104) renders the clear button inside the input box: an `absolute right-2.5` wrapper, and at `inputSize="lg"` (the touch step, e.g. inside `PhoneShell`) the button is `-mr-2.5 h-11 w-11` for the 44pt target. That 44px button sits over the input's right edge, so `npm run check:viewports` fails its tap-overlap check: `<input "Search"> edge tap reaches <button "Clear search">`. Repro: render `<SearchInput clearable value="x" inputSize="lg" />` in a phone-page demo and run `npm run check:viewports`. The phone-lookup-list work dropped `clearable` to get past the check, so the primitive still needs the fix and the archetype needs `clearable` back.

Decided by the operator: at touch the clear button sits beside the input, not over it. The input keeps its own full tap area; the button gets its own 44px cell.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] At `inputSize="lg"` with `clearable`, lay the clear button out as a sibling of the input (flex row, input `flex-1`, button its own 44x44 cell) instead of absolutely positioned over it; drop the `pr-16` reserve and the `-mr-2.5` offset for that case.
- [ ] Keep the sm/default sizes unchanged (inline X inside the box), including the `count` badge placement.
- [ ] Add a gallery demo (or extend an existing one) that renders `SearchInput` clearable with a value at `lg`, so `check:viewports` exercises the case on the phone viewport.
- [ ] Re-enable `clearable` on the search input of `phone-lookup-list` once that archetype is on the truth ref; if it has not landed when this is picked up, leave a one-line note in [[phone-surface-lookup-list]] instead.

## Acceptance

- `npm run check:viewports` passes with a clearable `SearchInput` at `lg` holding a value, with no tap-overlap between the input and the clear button.
- Clicking the clear button at `lg` calls `onChange("")` and refocuses the input; the button's hit area is at least 44px in both dimensions.
- No other `SearchInput` size or call site changes its rendered layout: the sm and default sizes are unchanged and the existing `search-input.test.tsx` and `control-density.test.tsx` cases still pass.
- No other touch-density control places a tap target inside another control's box (every clearable/trailing-action input at `lg` passes the same tap-overlap check).

## Related

- [[phone-surface-lookup-list]] — the archetype that dropped `clearable` to pass the check
- [[phone-tap-targets-touch-density-default]] — touch density sets the `lg` step
- [[search-input-band-min-width]] — earlier SearchInput layout fix
- [[touch-density-icon-button-step]] — the 44pt step this button follows
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface that mounts touch-density inputs
