---
area: archetypes
opened: 2026-12-24
status: ready
model: opus
model_reason: "changes the shared phone frame and three contracts"
value: normal
conventional_hours: 14
conventional_hours_by: agent
depends_on: [progress-path-snake-and-line]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# Phone header surface, line above the title and attention card

## Context

ADR 0020 §4 lets a project fill the phone header through the `--brand-header`, `--brand-header-foreground` and `--brand-header-radius` roles. This slice (package B4) changes `PhoneFrame`, `phone-status-overview`, `phone-detail-stack` and `phone-task-form`. behandlungskompass stacks its own practice band on top of the frame today, which gives two headers. brickshop-manager and controlling-app also use the frame and set no role, so their look must not change.

## What to do

- [ ] `PhoneFrame`: read the header roles, falling back to today's background, text colour and square edge.
- [ ] `PhoneFrame`: add a typed line above the title (a name plus small actions such as switch person and sign out) and forward it through the three archetypes.
- [ ] `phone-status-overview`: render title and progress on the one header surface; the title row stays pinned, the progress scrolls away. `progress` takes optional steps and then shows `ProgressPath`; the percent value stays valid and `hint` stays.
- [ ] `phone-status-overview`: the accented card reads `--attention`, still with exactly one action.
- [ ] `phone-task-form`: a task is an entry (default) or a decision; a decision's header reads `--attention`. Write the rule into the contract: a decision records the user's choice between offered options that someone waits for.
- [ ] Update the three contracts, their MANIFEST entries and `package.json`.

## Acceptance

- With no role set, the baselines of every phone archetype whose demo does not use the new slots are unchanged.
- A demo with the roles set shows title and path on one filled surface, and its text measures at least 4.5:1.
- The page has no horizontal scroll at 390px.
- The title row is still visible after scrolling the status overview to its end.
- A decision form's header renders the attention surface; an entry form's header does not.

## Related

- [[progress-path-snake-and-line]] — must ship first: the status header renders the path
- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — Two surfaces
- [[phone-frame-header-actions-slot]]
