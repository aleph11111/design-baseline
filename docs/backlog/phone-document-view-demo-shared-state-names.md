---
area: archetypes
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
depends_on: [phone-gallery-archetype-page-state-variants]
model: sonnet
model_reason: "scoped demo edit plus a check-script loop; cause established, follows the existing phone-kpi-summary and phone-detail-stack state parsing"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:30:00Z
---

# Phone document view demo honours the shared state names

## Context

The phone gallery's standard-state devices (`?state=loading|empty|error`, added by [[phone-gallery-archetype-page-state-variants]], PR #998) render the default view for `phone-document-view`, because `src/examples/phone-document-view-demo.tsx` parses `?state=` into its own vocabulary (`list-loading`, `list-empty`, `list-error`, `open`, `open-loading`, `open-error`) and treats any other value, including `loading`, `empty` and `error`, as `list`. The shared vocabulary is documented in `docs/archetypes/README.md` (added by that ticket); `src/examples/phone-kpi-summary-demo.tsx` and `src/examples/phone-detail-stack-demo.tsx` already follow it. A scan of `src/examples/phone-*-demo.tsx` shows two more demos off the vocabulary: `phone-thread-demo.tsx` reads `?variant=` (not `?state=`), and `phone-task-form-demo.tsx` switches load states only through in-page chips; `phone-lookup-list-demo.tsx` has `loading` and `error` but names its empty state `no-match`.

## What to do

- [ ] In `src/examples/phone-document-view-demo.tsx`, accept `?state=loading`, `empty` and `error` as the list-level loading, empty and error views (aliases of `list-loading`, `list-empty`, `list-error`); keep `open`, `open-loading`, `open-error` and the existing `list-*` names working as additive extras, so the `PHONE_PAGES` entries in `scripts/check-viewports.mjs` keep passing.
- [ ] Make `phone-thread-demo.tsx` and `phone-task-form-demo.tsx` honour `?state=loading|empty|error` as well (thread: alias to its `loading` / `empty` / `error` variants, keep `?variant=`; task-form: initial load state from the hash, chips stay), and let `phone-lookup-list-demo.tsx` read `?state=empty` as its `no-match` view.
- [ ] Add the `?state=loading|empty|error` routes of these four archetypes to the phone sweep in `scripts/check-viewports.mjs` if the sweep added by the dependency does not already cover every `phone-page` archetype from MANIFEST.

## Acceptance

- The `#/a/phone-document-view` gallery page shows distinct loading, empty and error devices, each different from the default list device.
- `check:viewports` sweeps `phone-document-view?state=loading|empty|error` strict at phone and exits clean.
- No other `phone-page` demo renders its default view for `?state=loading`, `empty` or `error`: every `src/examples/phone-*-demo.tsx` shows a distinct view for each of the three, and the previously supported `?state=` and `?variant=` names are unchanged.

## Related

- [[phone-gallery-archetype-page-state-variants]] — must ship first: it adds the state devices to `ArchetypePage`, the shared vocabulary in `docs/archetypes/README.md` and the strict `?state=` sweep this ticket's acceptance runs against
- [[phone-surface-archetype-family]]
- [[phone-surface-document-view]]
- [docs/RULES.md](/docs/RULES.md) — living demo per variant axis
