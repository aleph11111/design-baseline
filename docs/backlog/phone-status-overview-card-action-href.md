---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "scoped additive prop following the existing renderLink pattern in two sibling phone archetypes"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# phone-status-overview card actions gain optional href links

## Context

`PhoneStatusOverviewShell` (`src/components/archetypes/phone-status-overview/PhoneStatusOverviewShell.tsx`) types card actions as `PhoneAction` (`src/components/layout/PhoneFrame.tsx`), which has only `onClick`; its `CardAction` always renders a `<Button type="button">`. A consumer whose card action navigates therefore loses real links: no open-in-new-tab, no long-press link menu, no link role for screen readers, and navigation needs `router.push` in JS. Seen in the behandlungskompass portal overview (phone-surface-portal): the cards "Entscheiden", "Was passiert", "Termin verschieben" and "Einwilligung öffnen" became buttons, and its e2e specs switched `getByRole('link')` to `'button'`.

The baseline already has the pattern for navigating phone controls: `renderLink: (href, children) => ReactNode` on `PhoneLauncher` and `PhoneDetailStackShell` (the latter defaults to a plain `<a href>`), so the router's own link component stays the consumer's choice.

## What to do

- [ ] Add an optional `href` to the card-action type of `phone-status-overview` (a local extension of `PhoneAction`, so the `PhoneFrame` action bar type and `phone-task-form` stay untouched); an action with `href` renders an anchor, an action with only `onClick` still renders a `<button>`.
- [ ] Add an optional `renderLink?: (href, children) => React.ReactElement` prop on the shell, defaulting to a plain `<a href>`, matching `PhoneDetailStackShell` (per its `defaultLink`). Render the anchor through the existing `Button` `asChild` so it keeps the 44pt tap target, `size="lg"`, variant and focus ring.
- [ ] Document `href` and `renderLink` in `docs/archetypes/phone-status-overview.md` and bump its contract version 1.0 → 1.1, role-only wording (no Tailwind classes, per CLAUDE.md).
- [ ] Add a gallery demo state in `phone-status-overview-demo.tsx` showing link actions next to a button action, per the living-demos convention; extend `phone-status-overview-demo.test.tsx`.
- [ ] Minor `package.json` bump plus a `CHANGELOG.md` entry (consumer note: none required, render unchanged without `href`; mention `renderLink` for router links).

## Acceptance

- An action with `href` renders `<a href>` with the 44pt tap target and the focus ring, and exposes the `link` role.
- An action with only `onClick` still renders a `<button>`; a card without `href` actions is unchanged.
- A `disabled` or `pending` action with `href` is not navigable (no live `href`, `aria-disabled` set) and a custom `renderLink` is used for every href action.
- `npm run check:viewports` passes strict at phone, and the screenshot baselines for unchanged demo states stay unchanged.
- `npm test` passes, including the version-bump check that requires a `CHANGELOG.md` entry for the new minor version.

## Related

- [[archetype-gap-phone-status-overview]]
- [[phone-surface-launcher]]
- [[phone-surface-detail-stack]]
- [[phone-frame-header-actions-slot]]
