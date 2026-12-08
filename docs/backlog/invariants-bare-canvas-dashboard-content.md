---
area: tooling
opened: 2026-12-08
status: ready
value: normal
conventional_hours: 4
conventional_hours_by: agent
model: sonnet
model_reason: "one new check code in the existing checkPageInvariants, following the file's stable-code pattern"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-08T00:00:00Z
---

# checkPageInvariants fails dashboard content sitting bare on the page canvas

## Context

`docs/archetypes/analytics-dashboard.md` (v4.7, [ADR-0015](/docs/adr/0015-page-body-section-card-stack.md)) says the `DashboardShell` body is a stack of raised section cards. Nothing enforces it: `DashboardShell` accepts any children, and neither `scripts/lint-design.mjs` nor `checkPageInvariants` (`src/testing/invariants.mjs`) flags content on the bare page canvas.

Hit in controlling-app `frontend/src/app/page.tsx` (Start page, v0.85.0): the Status and Performance tabs rendered a raw `<Table>` directly in `DashboardShell` on the gray canvas, while the Datenstand tab used `SectionCard`. The same page showed carded and uncarded tables side by side. Repro: put `<Table>` as a direct child of `DashboardShell`; `lint-design` reports 0 errors.

The fix belongs in `checkPageInvariants`, not `lint-design`: a static rule sees only a direct JSX child, while composed wrappers (a consumer's `StatusTable` component) hide the table from the linter but not from the rendered DOM (matches the existing geometry checks `clipped`, `textClip`, `figureTable`).

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add one new stable-code check (`<code>: <message>`, so `options.knownGaps` can downgrade it) to `checkPageInvariants` in `src/testing/invariants.mjs`: on a page whose body is a card stack, a table, list or text block that is not inside a raised card surface (`SectionCard` / `SurfaceFrame` / dashboard widget chrome) fails. Find the card-surface marker in the shipped primitives rather than matching class names.
- [ ] Cap the report at five outermost offenders and honour the `data-` opt-out pattern the file already uses (`data-scroll-region`, `data-fact-exempt`), per v0.75.0 / v0.84.4.
- [ ] Update `src/testing/invariants.d.mts`, the `docs/STYLE.md` rubric, `docs/archetypes/analytics-dashboard.md` (name the check as the enforcement) and `CHANGELOG.md` with a minor version bump.
- [ ] Run the new check over every `kind: page` demo via `npm run check:viewports`; fix or record (`PAGE_GAPS`) any demo it flags.

## Acceptance

- `src/testing/invariants.test.ts` shows a failure when a `<table>` is a direct child of a `DashboardShell` body, and passes once the same table sits inside `SectionCard`.
- The check fails for a bare list and a bare text block too, and no other element class (toolbar band, tab strip, page title) is flagged.
- `npm run check:viewports` exits 0 on all demos at the device triad after the change.
- Every card-stack archetype shell is covered by the check, not only `DashboardShell`; a page that is one single frame is unchanged.

## Related

- [[page-body-section-card-stack-analytics-dashboard]]
- [[page-body-section-card-stack-primitive]]
- [[invariants-duplicate-fact-check]]
- [ADR-0015](/docs/adr/0015-page-body-section-card-stack.md) — page body is one frame or a stack of raised section cards
