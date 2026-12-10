---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 7
conventional_hours_by: agent
model: sonnet
model_reason: "additive optional slots on a shipped phone-page archetype; shape and slots named by the consumer report, follows the existing PhoneDocumentView props"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# Archetype gap: phone document list with upload form and review status

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/dokumente/page.tsx` (patient-portal documents, phone surface). Shape: a file-upload form (category select, file input, submit) above a list of the person's own uploads, each row showing category, date and a review-status badge; the file itself is never viewed. No `kind: phone-page` archetype covers it, so the consumer's page ticket is blocked on this gap and never hand-rolls the shape.

Nearest shipped archetypes:

- `phone-document-view` (`src/components/archetypes/phone-document-view/PhoneDocumentView.tsx`, contract `docs/archetypes/phone-document-view.md`): a list of `PhoneDocument` rows (`title`, `meta`) whose tap opens an inline PDF viewer with share/download. It has no upload slot and no per-row status, and `onOpen` is a required prop, so a list that must not open anything does not fit as-is.
- `phone-task-form` (`docs/archetypes/phone-task-form.md`): one form with a pinned primary action, but no list under it.

The gap, as named by the consumer report, is an upload slot and a per-row status badge on `phone-document-view`. Opening is then optional: without `onOpen` the rows are plain, non-tappable rows and the viewer and share/download bar never appear.

## What to do

- [ ] Update the role-only contract `docs/archetypes/phone-document-view.md` (rules 2–3 of `docs/RULES.md`) with three optional roles: an upload form above the list (a category choice, a file choice and one submit action with its own pending and error state, the submit pinned in the action bar as in `phone-task-form`), a per-row status badge, and a list that is read-only when no open handler is given. No Tailwind classes, primitive names or consumer names.
- [ ] Add the optional typed props in `PhoneDocumentView.tsx`: an `upload` slot (typed fields plus `onSubmit`, `pending`, `error`), `status` on `PhoneDocument` (label plus tone, so the badge is not colour-only), and make `onOpen` optional. Omitting all of them leaves the render byte-identical to today.
- [ ] Extend `src/examples/phone-document-view-demo.tsx` with a living demo of each slot (living-demos convention): upload form with category select, rows with a status badge in every tone, and a read-only list with no viewer.
- [ ] Add tests in `src/components/archetypes/phone-document-view/PhoneDocumentView.test.tsx` for each slot present and absent, for a row without `onOpen` not being tappable, and for the submit disabled while the form is incomplete or pending.
- [ ] Bump the MANIFEST entry `phone-document-view` and the package version (additive minor, next free at rebase time), cover the new demo in `npm run check:viewports` at the phone device, and refresh the phone baseline via `npm run screenshots:update`.

## Acceptance

- The `phone-document-view` demo renders an upload form above the list with a category select, a file input and a submit action pinned in the action bar.
- Each row in the demo shows its title, category and date and a status badge whose text names the state, not only its colour.
- With no `onOpen`, rows are not tappable and the viewer and share/download bar never appear.
- The submit is disabled while the category or file is missing, shows its pending state while submitting, and a failure is shown above the action without clearing the chosen file.
- Existing `phone-document-view` consumers are unchanged: with none of the new props passed, the existing tests and screenshot baselines pass without edits.
- `npm run check:viewports` passes at phone width with no horizontal overflow and no tap target under the touch minimum, including the select and file input.
- The contract names no Tailwind classes, primitive names or consumer names.

## Related

- [[phone-surface-document-view]] — the shipped archetype this extends
- [[phone-surface-task-form]] — source of the pinned-submit form pattern
- [[phone-document-view-cross-origin-download]] — last change to the same archetype
- [[phone-surface-archetype-family]] — roadmap the phone family lives under
- [[archetype-gap-phone-thread-notice-and-composer-select]] — sibling phone-family gap from the same consumer
- [[phone-tap-targets-touch-density-default]] — touch-target floor the select and file input must meet
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model, action bar
