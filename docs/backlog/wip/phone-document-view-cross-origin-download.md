---
area: archetypes
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T14:00:00Z'
---

# PhoneDocumentView download navigates tab away for cross-origin PDFs

## Context

`download()` in `src/components/archetypes/phone-document-view/PhoneDocumentView.tsx` (~line 67–70) creates an anchor with `a.download = doc.filename ?? ...` and clicks it. Browsers ignore the `download` attribute for cross-origin URLs (CDN or signed-URL PDFs), so the click becomes a plain navigation: the Download action, and the Share fallback that calls `download()` where `navigator.share` is missing or fails (`shareOrDownload`, ~line 55–64), navigate the tab away from the app. Repro: open a document whose `url` is cross-origin and tap Download.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add an optional `PhoneOpenDocument.downloadUrl?: string`: a URL whose server answers with `Content-Disposition: attachment` (the consumer supplies it, e.g. a signed storage URL created with a download filename, or an export endpoint that sets the header). `download()` uses `downloadUrl ?? url`.
- [ ] Fix `download()` so a cross-origin URL never replaces the app tab: when it falls back to `url` (no `downloadUrl`) set `target="_blank"` and `rel="noopener"` on the anchor; with `downloadUrl` set no `target`. Share keeps sharing `url` and never fetches.
- [ ] Document in the `downloadUrl` / `url` JSDoc and in `docs/archetypes/phone-document-view.md` (role-only wording, no class, primitive or backend names: "a download address that asks the browser to save the file") that `filename` is honoured only for same-origin or blob URLs; otherwise the server's Content-Disposition decides.
- [ ] Add tests in `PhoneDocumentView.test.tsx` for three cases: with `downloadUrl` the anchor's href is that URL and it has no `target`; with only a cross-origin `url` (Download and Share fallback) the anchor has `target="_blank"`; with a same-origin `url` the anchor's `download` equals `filename`.
- [ ] Bump `package.json` and add the `CHANGELOG.md` row per `docs/RULES.md` rule 11.

## Acceptance

- Download and the Share fallback on a cross-origin `url` no longer navigate the app tab; the anchor opens in a new tab.
- No other path in `PhoneDocumentView.tsx` that clicks a generated anchor navigates the current tab, and every similar call site in `src/components/archetypes/` is checked for the same `a.download` assumption.
- A same-origin `url` still downloads with the `filename` (unchanged behaviour).
- `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-document-view]] — the ticket that ships this archetype; this defect sits in its branch
- [[phone-surface-archetype-family]] — the roadmap the archetype belongs to
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model

## Decision

Resolved 2026-12-10 by independent review (operator delegated the call): `target="_blank"` fallback plus an optional consumer-supplied `downloadUrl` served with `Content-Disposition: attachment` — the package stays backend-agnostic and the attachment header is the only way to name a cross-origin file on iOS Safari and Android Chrome. Rejected: fetching to a blob URL (needs CORS on every storage/export origin, export endpoints may need auth cookies a CORS fetch omits, holds the whole PDF in memory) and Web Share with files after a fetch (iOS drops the tap's user activation across the `await`, so `navigator.share({files})` fails). Documentation-only was rejected because it leaves the tab-navigation defect.
