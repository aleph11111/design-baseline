---
area: layout
opened: 2026-12-09
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-09T00:00:00Z
---

# HeadingRow unbreakable title words shared by PageHeader and NestedPageHeading

## Context

Follow-up to PR 928 (v0.86.1). The `titleSqueeze` fix only covers `TransactionDocumentShell`: `src/components/archetypes/transaction-document/TransactionDocumentShell.tsx` (~271-273) wraps each space-delimited word of a string title in `@xl:whitespace-nowrap`, so the browser min-content of the title equals the whole word. `HeadingRow`'s `titleBlock` (`src/components/layout/HeadingRow.tsx`, `@xl:min-w-min @xl:flex-1 @xl:basis-0`) floors at the h1's min-content, which for any other title is the longest hyphen segment (browsers break min-content at hyphens). `checkPageInvariants` `titleSqueeze` (`src/testing/invariants.mjs` ~317) counts the whole space-free token as the longest word, so any other `HeadingRow` consumer (`PageHeader` on `detail-overview`, `form-page` etc., or a `NestedPageHeading` h2) with a long hyphenated token beside a wide actions cluster, e.g. a detail-overview page titled `PO-SUPPLIER-2026-10-000123456`, still trips `titleSqueeze`. The v0.86.1 CHANGELOG line telling consumers to remove `titleSqueeze` known-failing entries for `HeadingRow` pages is only true for transaction-document pages until this ships.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Move the per-word unbreakable split out of `TransactionDocumentShell.tsx` into one helper next to `HeadingRow` (string headings only, `@xl` and up: each space-delimited word in `@xl:whitespace-nowrap`), used by `PageHeader` (h1) and `NestedPageHeading` (h2); a non-string title passes through unchanged.
- [ ] Drop the per-shell copy in `TransactionDocumentShell.tsx`; keep its `line-clamp-2 break-words` wrapper and tooltip.
- [ ] Add a `?variant=worst-title` demo (long hyphenated title, wide actions cluster) for `detail-overview` in `src/examples/detail-overview-demo.tsx` and a nested-heading demo, so `npm run check:viewports` exercises both; confirm they fail before the helper and pass after.
- [ ] Bump the version and add a CHANGELOG entry per repo rules; correct the v0.86.1 consumer line scope in the new entry.

## Acceptance

- `npm run check:viewports` passes the detail-overview and nested-heading worst-title demos at the device triad; `titleSqueeze` no longer fires on them.
- No other `HeadingRow` consumer (`PageHeader` or `NestedPageHeading`) with a long hyphenated string title beside a wide actions cluster trips `titleSqueeze`; every `PageHeader` and `NestedPageHeading` string title renders unbreakable words from `@xl`.
- `TransactionDocumentShell` renders its title unchanged after the per-shell copy is removed; the `transaction-document` `?variant=worst-title` demo still passes.
- A non-string title renders unchanged by the helper.

## Related

- [[heading-row-title-squeezed-below-longest-word]] — the v0.86.1 fix this completes
- [[refactor-nested-page-heading-copies-page-header]]
- [[transaction-document-title-vs-heading-lines]]
- [[archetype-convergence-nested-heading-primitive]]
