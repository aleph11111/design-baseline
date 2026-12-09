---
area: archetypes
opened: 2026-12-08
status: ready
value: high
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "scoped shell layout fix; cause established (page too short to scroll the target clear of the sticky bar), pattern exists in FormPageActions"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-08T00:00:00Z
---

# TransactionDocumentShell sticky next-step bar steals ledger lock tap on phone

## Context

`src/components/archetypes/transaction-document/TransactionDocumentShell.tsx` (~line 375) renders the phone next-step bar as `data-slot="td-next-step-bar"` with `sticky bottom-0 z-10 border-t bg-background/95 p-3`, last child inside the stack body. The lock icon button from `src/components/archetypes/transaction-document/parts.tsx` (aria-label `Locked: Cost <item>`, ledger `compactRowLocks`) sits partly under that bar at scroll 0.

`checkPageInvariants` `tapOverlap` (`src/testing/invariants.mjs` ~line 560) exempts a bottom-pinned bar only when the remaining page scroll lifts the target's bottom above the bar's top (`room >= need`). A short worst-case page has too little scroll room, so the exemption does not apply and the check fails.

Consumer repro (brickshop-manager `/orders/:id`, phone, worst-case fixture, paid unshipped order, primary action "Start picking"): `<button Locked: Cost 3x LEGO Icons Ultimate Coll...> edge tap reaches <a Start picking>`. The consumer cannot fix it (both elements are shell-owned; the sibling fixture, shipped without carrier scan, already passes). This blocks the brickshop-manager ticket `orders-offers-detail-visual-invariants` (known-failing entry `/orders/:id` phone `tapOverlap`).

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `TransactionDocumentShell.tsx`, reserve scroll room below the last content equal to the sticky bar's height on phone (bottom padding on the stack body, or render the bar in-flow when the page is shorter than the viewport), so the page can always scroll content clear of the bar.
- [ ] Add a phone demo/fixture in the gallery that reproduces the short worst-case page (locked ledger row plus primary action) so `check:viewports` covers it.
- [ ] Bump `package.json` version and add a `CHANGELOG.md` entry per repo rules (`scripts/verify-package-version.mjs`); run `npm run screenshots:update` only if a baseline changes intentionally.

## Acceptance

- `checkPageInvariants` reports no `tapOverlap` for any `TransactionDocumentShell` consumer or demo at phone, including the short worst-case page; no other sticky or fixed bar in the archetype shells leaves a target covered at every scroll position.
- At phone, scrolled to the end, the last ledger lock button's bottom sits above the top of `td-next-step-bar`.
- Desktop and laptop layouts are unchanged (the bar still renders only when `isMobile`); `npm test`, `check:viewports` and `screenshots` pass.

## Related

- [[transaction-document-next-step-panel-compact-layout]]
- [[archetype-rollout-form-page-sticky-footer-misaligned-on-mobile]]
- [[ledgertable-compact-row-lock]]
- [[phone-tap-targets-touch-density-default]]
- [ADR-0014](/docs/adr/0014-transaction-document-page-archetype.md) — Transaction documents are their own `kind: page` archetype

## Outcome

Root cause was in the check, not the shell. `td-next-step-bar` is `sticky bottom-0` and the page can scroll it clear in a normal app shell, but brickshop-manager's `MainLayout` scrolls inside `main` (`h-svh` + `overflow-auto`), so `document.documentElement.scrollHeight` equals the viewport and `tapOverlap` computed `room = 0`, so the bottom-bar exemption never applied. Reserving padding in the shell could not change that: the document stays unscrollable.

Fix (v0.86.2): `checkPageInvariants` measures the remaining scroll of the target's nearest scrolling ancestor, falling back to the document. A target already scrolled to the end under the bar, and a top-pinned bar, still fail (jsdom cases in `invariants.test.ts`). The gallery gains `?variant=locked-start` (long locked ledger line plus "Start picking") swept by `check:viewports`.

Verified against the consumer: with the patched check, brickshop-manager's `/orders/:id` phone run reports the known-failing `tapOverlap` entry as now passing.
