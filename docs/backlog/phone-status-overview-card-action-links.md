---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "pattern-following: mirrors the existing renderLink seam of phone-detail-stack"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# Phone status overview card actions as real links

## Context

Consumer behandlungskompass, `src/app/(portal)/portal/overview-screen.tsx`. `CardAction` in `src/components/archetypes/phone-status-overview/PhoneStatusOverviewShell.tsx` renders every card action as a `Button` with `onClick` only; `PhoneAction` (`src/components/layout/PhoneFrame.tsx`) has label/onClick/type/form/pending/disabled and no `href`. The consumer cards "Was passiert?", "Termin verschieben" and "Entscheiden" are navigations and use `router.push` buttons, so there is no open-in-new-tab, no long-press link menu and no anchor semantics.

Sibling archetypes already solve it: `phone-detail-stack` takes a shell-level `renderLink` (`PhoneDetailStackShell.tsx:93`, `defaultLink` plain-anchor fallback at line 118) and `phone-launcher` takes `renderLink` for link tiles. Decision resolved with the filer: shell-level `renderLink` plus per-action `href` (matches detail-stack); a per-action render prop is rejected. Shared `PhoneAction` is also used by the `PhoneFrame` action bar and must not be widened.

## What to do

- [ ] In `PhoneStatusOverviewShell.tsx`, add a shell-local action type (`PhoneAction` or `PhoneAction` with `href`, no `onClick`) used by both `PhoneStatusInfoCard.actions` and `PhoneStatusDecisionCard.action`; leave `PhoneAction` in `PhoneFrame.tsx` unchanged.
- [ ] Add optional shell prop `renderLink?: (href: string, children: React.ReactNode) => React.ReactElement` with a plain-anchor default, same shape as `PhoneDetailStackShell`.
- [ ] Render an `href` action through `renderLink` styled as the same `lg` default/outline button (e.g. `Button asChild`), keeping the 44px tap target; `onClick` actions stay a `Button`.
- [ ] Apply this in `CardAction` so every action of info and decision cards supports `href`, not only the first.
- [ ] Update `docs/archetypes/phone-status-overview.md` (role-only contract) and `src/examples/phone-status-overview-demo.tsx` with a living href-action example, plus its test; bump the version per `docs/RULES.md`.

## Acceptance

- An action carrying `href` renders an anchor via `renderLink` with button styling and a 44px tap target.
- An action carrying `onClick` still renders a button, unchanged.
- Every action in info cards (both of two) and in the decision card renders as an anchor when it carries `href`.
- `PhoneAction` in `PhoneFrame.tsx` is unchanged, and the `PhoneFrame` action bar behaves as before.

## Related

- [[archetype-gap-phone-status-overview]]
- [[phone-surface-launcher]]
- [[archetype-gap-launcher-tile-grid]]
