---
area: archetypes
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 1
conventional_hours_by: agent
model: sonnet
model_reason: "three scoped fixes in one archetype and its demo; a ready patch commit already exists"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T15:00:00Z'
---

# Fix phone-lookup-list duplicate keys, list-wide aria-live and demo hash read

## Context

Follow-up to the phone-lookup-list archetype (PR #970), which landed before its review-fix commit. Three defects remain on origin/main in `src/components/archetypes/phone-lookup-list/PhoneLookupList.tsx` and `src/examples/phone-lookup-list-demo.tsx`:

1. `ResultCard` keys its field rows with `key={f.label}` (line 83), so two fields sharing a label raise a React duplicate-key warning.
2. The results region (`data-slot="phone-lookup-results"`, line 146) carries `aria-live="polite"` around the whole card list, so a screen reader re-reads every card each time results change. The loading plane already has `role="status"`.
3. The demo reads the `?state=` hash once at module load (`const pinned = window.location.hash.match(...)`, line 42), so navigating between hash variants without a reload keeps the first state.

A ready patch exists as a local, unpushed commit, "fix(phone-lookup-list): unique field keys, per-mount hash variant, no list-wide aria-live", on branch `feat/phone-surface-lookup-list` in the `phone-surface-lookup-list` worktree. Cherry-pick it if the branch still exists; otherwise redo the three edits.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Key `ResultCard` field rows by index plus label instead of label alone in `PhoneLookupList.tsx`.
- [ ] Drop `aria-live` from the `phone-lookup-results` region (the loading plane keeps its `role="status"`), or replace it with a short "N results" live line; prefer the drop.
- [ ] Read the `?state=` hash per mount in `phone-lookup-list-demo.tsx` (inside the component, not at module scope).
- [ ] Check the other phone archetypes and demos (`phone-launcher`, `phone-document-view`, `phone-detail-stack`) for the same label-keyed rows, list-wide `aria-live`, or module-load hash read, and fix any found.

## Acceptance

- A `ResultCard` with two fields of the same label renders with no React duplicate-key warning.
- The `phone-lookup-results` region no longer carries `aria-live`, and no other phone archetype wraps a whole card list in `aria-live`.
- Changing the `?state=` hash between mounts of the demo shows the newly pinned state, and no other phone demo reads its hash at module load.
- `npx tsc --noEmit` and `npm test` pass.

## Related

- [[phone-surface-lookup-list]] — the shipped archetype ticket this fixes
- [[phone-surface-archetype-family]] — parent roadmap
