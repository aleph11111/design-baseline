---
area: archetypes
opened: '2026-12-10'
status: needs-enrichment
value: normal
conventional_hours: 2
conventional_hours_by: agent
blocked_on_branch: feat/phone-surface-document-view
gate:
  score: 4
  passed: [title, context, what_to_do, acceptance]
  failed:
    - open_question: "unresolved fork (fix mechanism) auto-resolved to the recommended default; operator confirms before /feat"
  graded_at: '2026-12-10T00:00:00Z'
---

# PhoneDocumentView download navigates tab away for cross-origin PDFs

## Context

`download()` in `src/components/archetypes/phone-document-view/PhoneDocumentView.tsx` (~line 67–70) creates an anchor with `a.download = doc.filename ?? ...` and clicks it. Browsers ignore the `download` attribute for cross-origin URLs (CDN or signed-URL PDFs), so the click becomes a plain navigation: the Download action, and the Share fallback that calls `download()` where `navigator.share` is missing or fails (`shareOrDownload`, ~line 55–64), navigate the tab away from the app. Repro: open a document whose `url` is cross-origin and tap Download. The file exists only on the unmerged branch `feat/phone-surface-document-view`, not on `origin/main`, hence `blocked_on_branch`.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Fix `download()` so a cross-origin `url` never replaces the app tab: set `target="_blank"` and `rel="noopener"` on the anchor, so a browser that ignores `download` opens the PDF in a new tab (Recommended default; alternatives under Open question).
- [ ] Document in the `PhoneOpenDocument.url` JSDoc and in `docs/archetypes/phone-document-view.md` (role-only wording, no class or primitive names) that `filename` is honoured only for same-origin or blob URLs.
- [ ] Add a test in `PhoneDocumentView.test.tsx` that renders an open document with a cross-origin `url`, triggers Download and Share-fallback, and asserts the created anchor carries `target="_blank"`.

## Acceptance

- Download and the Share fallback on a cross-origin `url` no longer navigate the app tab; the anchor opens in a new tab.
- No other path in `PhoneDocumentView.tsx` that clicks a generated anchor navigates the current tab, and every similar call site in `src/components/archetypes/` is checked for the same `a.download` assumption.
- A same-origin `url` still downloads with the `filename` (unchanged behaviour).
- `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-document-view]] — the ticket that ships this archetype; this defect sits in its branch
- [[phone-surface-archetype-family]] — the roadmap the archetype belongs to
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model

## Open question

Fix mechanism for a cross-origin `url`. Recommended (asserted above): `target="_blank"` + `rel="noopener"` — smallest change, keeps the app tab, no CORS dependency. Alternatives: (a) `fetch` to a blob URL first, then download the blob — gives a real download but needs CORS headers on the CDN or signed URL, which often are absent; (b) only document the same-origin requirement in JSDoc and the contract, with no code change — leaves the tab-navigation defect for cross-origin consumers.
