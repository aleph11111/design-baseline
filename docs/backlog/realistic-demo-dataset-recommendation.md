---
area: docs
opened: 2026-12-24
status: ready
model: sonnet
model_reason: "one documented recommendation, no design left open"
value: normal
conventional_hours: 3
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# Recommend a realistic demo dataset for every consumer app

## Context

Screenshots with 0,00 € or empty pages allow no judgement on a design. `docs/STYLE.md` defines the devices every page is viewed at, but says nothing about the data on the page. Each consumer app should ship a seeded, synthetic demo dataset that its visual checks run against. behandlungskompass already has one (`pnpm db:seed:demo`).

## What to do

- [ ] Add a short section to `docs/STYLE.md` beside "The devices": every app has one seed command for a synthetic demo dataset, and visual checks run against it.
- [ ] Name what the dataset covers: typical amounts, a long name, a list long enough to scroll, one overdue or waiting item, and one empty case.
- [ ] State that the data is synthetic and never copied from production.

## Acceptance

- `docs/STYLE.md` shows the recommendation with the five cases the dataset covers.
- The section names one existing consumer seed as its example.

## Related

- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [[phone-surface-device-policy]]
