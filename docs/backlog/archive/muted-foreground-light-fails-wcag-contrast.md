---
area: a11y
opened: '2026-12-16'
status: done
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "scoped token change with an established cause (one light-theme token value) plus screenshot re-baseline"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-16T12:00:00Z
---

# Light-theme muted-foreground token fails WCAG AA contrast

## Context

`impeccable detect` on the built gallery (2026-12-16, 29 of 63 demo scans) measures the light-theme `--muted-foreground` (`#64748b`, `215.4 16.3% 46.9%` at `src/styles/tokens.css:41`) on the sidebar background `#efeff0` at 4.1:1; WCAG AA needs 4.5:1 for the 12px overline text of the `AppSidebar` group labels (`CollapsibleTrigger` with `OVERLINE_CLASS`, `src/components/layout/Sidebar.tsx:222`). The same token lands at 4.4:1 on `--muted` (`#f7f7f7`) surfaces across 54 scans (e.g. `p.max-w-prose.text-sm`). Every consumer inherits it via `AppShell`. `docs/STYLE.md:32` documents the token value and must follow the change. Repro: `npm run gallery:build`, `vite preview`, then `impeccable detect --json http://localhost:<port>/#/a/report`. The dark-theme value was not measured in this scan.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Darken the light `--muted-foreground` value in `src/styles/tokens.css` until it clears 4.5:1 on the sidebar background, on `--muted`, and on `--background`; fix at the token, not per component.
- [ ] Update the token table row in `docs/STYLE.md` to the new value.
- [ ] Re-baseline the pixel screenshots with `npm run screenshots:update` and review the PNG diff.
- [ ] Bump `package.json` `"version"` in the same PR (per `docs/RULES.md` rule 11).

## Acceptance

- `impeccable detect` on the rebuilt gallery reports no contrast finding for `--muted-foreground` text on the sidebar background or on `--muted`.
- No other light-theme text/background pair using `--muted-foreground` measures below 4.5:1 across the gallery scans.
- `npm run screenshots` passes against the re-baselined images, and `npm run check:viewports` still passes.

## Related

- [[sidebar-icon-rail-stays-32px-under-touch]]
- [[tablet-touch-fails-44pt-tap-targets]]
- [docs/STYLE.md](/docs/STYLE.md) — token table and overline label contract

## Outcome (v0.124.1)

- Token set to `215.4 16.3% 42%`: 4.93:1 on sidebar `#efeff0`, 5.18:1 on `--muted` (`#f1f5f9`), 5.67:1 on `--background` (computed from WCAG luminance).
- `impeccable detect --json` on the rebuilt gallery, all 37 `#/a/<slug>` archetype routes: zero contrast findings.
- All 87 pixel baselines regenerated (the colour shift sat under `maxDiffPixelRatio: 0.001`, so a plain `screenshots:update` left them untouched; the PNGs were deleted and regenerated). `npm run screenshots` 87 passed; `check:viewports` 275/275.
- Not measured: the dark theme, and the gallery's `#/a/*` routes only (no non-archetype routes).
