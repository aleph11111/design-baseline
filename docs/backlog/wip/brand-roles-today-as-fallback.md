---
area: archetypes
opened: 2026-12-24
status: ready
model: opus
model_reason: "zero-pixel condition over every baseline, in both themes"
value: high
conventional_hours: 6
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# Optional brand roles in the token layer with today's look as fallback

## Context

ADR 0020 §1 lets a project set its page background, sidebar background, display face and surface radius, plus roles for "someone is needed here" and the current step. `src/styles/tokens.layer.css` fixes all of these today. This slice (package B1) adds the roles and wires the ones whose fallback is identical to today's value. A project that sets none of them must see no change at all.

## What to do

- [x] Read `--brand-canvas`, `--brand-chrome`, `--attention`, `--attention-foreground` and `--marker` in `src/styles/tokens.layer.css` as `var(--role, <today's value>)`, for light and dark. Never declare them in the layer's `:root` / `.dark` blocks (`scripts/verify-exports.mjs` invariant 5).
- [x] Add `--font-display` (fallback `--font-sans`) and `--radius-surface` (fallback `--radius`), overridable from a project's `tokens.css`.
- [x] Apply the canvas role to `AppShell`'s header band and to `PhoneShell`, whose fallback stays `--background`.
- [x] Apply the display face to the page title and the headline number, and the surface radius to the raised surfaces and cards.
- [x] Document the roles in `src/styles/tokens.css` (commented) and `docs/STYLE.md`: complete CSS colours for `--brand-*`, HSL triplets otherwise, both themes or neither.
- [x] Pin in the scan's test that the new roles are not reported by `brand-tokens-retired-role`, while `--db-*` still is.
- [x] Bump `package.json` and the MANIFEST entries whose shipped primitives changed.

## Acceptance

- Every existing screenshot baseline is unchanged: `git diff --stat origin/main -- tests/screenshots` is empty.
- A comparison of every screenshot before and after at zero tolerance shows no differing pixel (the suite itself tolerates 0.1%).
- A test in `src/styles/tokens.layer.test.ts` fails when a role loses its fallback in either theme.
- A project stylesheet that sets every role renders them on the work surface and the phone surface.
- `npx tsc --noEmit`, `npm test` and `npm run check:viewports` exit 0.

## Related

- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [ADR-0007](/docs/adr/0007-fleet-house-look-fixed-vs-brand-roles.md) — The fleet house look
- [[tokens-brand-font-seam-and-split-guard]]
