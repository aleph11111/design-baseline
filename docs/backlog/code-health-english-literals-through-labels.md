---
area: i18n
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 8
conventional_hours_by: agent
depends_on: [code-health-row-menu-keyboard-and-invariant-code]
model: sonnet
model_reason: "established useLabels pattern applied to a listed set of literals"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# English default strings in shipped components bypass the label presets

## Context

Batch B of the 2026-12-26 code-health session (operator approved). `useLabels()` in `src/lib/labels.tsx` localizes the package: the provider wins, and without one `<html lang="de">` gives `labelsDe`. Several shipped components carry English literals instead, so a German app shows English text. Reproduced on a `de` page: `ErrorBoundary` shows "Something went wrong" and "Try again", and `KeyValueRow` shows "Missing". `src/lib/labels-sweep.test.ts` misses them because it only catches literals equal to an existing preset value.

Literals (paths under `src/components/`):

- `ui/error-boundary.tsx:7,24-68` — the class reads the raw `BaselineLabelsContext`, which skips the `lang` fallback
- `archetypes/detail-overview/KeyValueRow.tsx:153-179` — "Missing", "Source", "Contested"
- `layout/FeedbackButton.tsx:29-38,60` — `DEFAULT_LABELS`
- `archetypes/phone-lookup-list/PhoneLookupList.tsx:148,162`
- `archetypes/phone-thread/PhoneThread.tsx:75-87,118`
- `archetypes/phone-document-view/PhoneDocumentView.tsx:146,176-269`
- `archetypes/phone-decision-queue/PhoneDecisionQueueShell.tsx:29-33`
- `archetypes/statement-with-filters/StatementTable.tsx:68`

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add English and German keys to the presets in `src/lib/labels.tsx`, reusing an existing key where the text matches, and read them through `useLabels()` in each listed component.
- [ ] Keep every existing `labels` / `*Label` prop as the override; it still wins over the preset.
- [ ] Render the `ErrorBoundary` fallback through a small function component that calls `useLabels()`, and drop the `BaselineLabelsContext` export (`src/lib/labels.tsx:427-428`).
- [ ] Correct the contracts that promise English defaults: `docs/archetypes/phone-document-view.md:70`, `docs/archetypes/phone-lookup-list.md:92`.
- [ ] Bump the package version, the affected MANIFEST entry versions and the CHANGELOG (rules 8 and 11 of `docs/RULES.md`).

## Acceptance

- With `<html lang="de">` and no provider, all listed components render their German text; a test covers each component.
- With no `lang` and no provider, the English text is unchanged.
- A caller-supplied label prop still wins over the preset.
- The label sweep covers all listed files, and no other shipped component returns a new English default outside the presets.
- `npx tsc --noEmit` and `npm test` exit 0.

## Related

- [[code-health-row-menu-keyboard-and-invariant-code]] — must ship first: both bump the package version and CHANGELOG, and the operator approved the batches in this order
- [[component-locale-provider]]
- [[archetype-shell-locale-overrides]]
- [[wizard-shell-back-busy-label-props-and-hardcoded-english-label-sweep]]
