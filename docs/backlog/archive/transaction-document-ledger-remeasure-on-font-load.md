---
area: archetypes
opened: 2026-12-09
status: done
value: normal
conventional_hours: 1.5
conventional_hours_by: agent
model: sonnet
model_reason: "scoped fix with an established cause; one effect in LedgerTable plus a jsdom test"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-09T00:00:00Z
---

# Transaction-document ledger figure widths stale after web font loads

## Context

`LedgerTable` (`src/components/archetypes/transaction-document/LedgerTable.tsx`, `textWidth` ~L63-71, shipped in v0.86.3 PR #932) sizes each inline figure column from canvas `measureText` during render, in the ledger's computed font. Nothing re-measures once a web font finishes loading. In a consumer using an `@font-face` font, a cold load can measure with the fallback font; if the fallback is narrower, a 7-digit column (e.g. `1.234.567,89 €`) comes out a few px too small and the ledger scrolls sideways at phone until a resize or a data change re-renders. The measurement is a render-time read of `ref.current`, so only a state change (the `useWidth` ResizeObserver, ~L49-57) triggers a re-measure today.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Bump a state counter in `LedgerTable` when `document.fonts.ready` resolves and on the `document.fonts` `loadingdone` event, so the widths recompute with the loaded font; clean up the listener on unmount and guard where `document.fonts` is absent (jsdom).
- [ ] Add a jsdom test that dispatches `loadingdone` on a stubbed `document.fonts` and asserts the figure widths are recomputed.

## Acceptance

- After a web font finishes loading, the ledger's inline figure columns re-measure and the gallery `?variant=large-amounts` ledger at phone 360 does not scroll sideways, even when the font loads late.
- Measuring happens once per font event, not per render, and no other render-time `measureText` call site in `src/components/` is left without a font-load re-measure.
- Where `document.fonts` is undefined (jsdom) the ledger renders unchanged.

## Related

- [[transaction-document-ledger-scrolls-sideways-large-amounts]] — shipped the canvas measurement this ticket completes
- [[tokens-brand-font-seam-and-split-guard]]
- [ADR-0014](/docs/adr/0014-transaction-document-page-archetype.md) — Transaction documents are their own `kind: page` archetype

## Resolution

Shipped in v0.86.5. `LedgerTable` gets a `useFontLoad` hook: a counter that ticks on `document.fonts.ready` and every `loadingdone`, re-rendering the ledger so its render-time `textWidth` reads run in the loaded font; the listener is removed on unmount and the hook is inert where `document.fonts` is undefined.

- Grep: `LedgerTable.tsx` `textWidth` is the only `measureText` call site in `src/` (no other call site left without a font-load re-measure).
- "Once per font event": the width map is a `useMemo` keyed on columns, rows, totals, locale, the font tick and the ledger box width (the host `ref` is attached only after the first render, so the box width re-triggers it), so `measureText` runs per data change or font event, not per render. (Review round 1 found the first version still measured every render; fixed.)
- Test: `LedgerTable.fontload.test.tsx` stubs `document.fonts` and a canvas, dispatches `loadingdone`, asserts the figure column goes 112px → 232px and that unmount calls `removeEventListener` with the registered handler; a second case asserts unchanged output without `document.fonts`.
