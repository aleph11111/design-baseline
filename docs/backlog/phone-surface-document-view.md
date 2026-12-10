---
area: archetypes
opened: '2026-12-10'
status: ready
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
value: normal
conventional_hours: 12
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Phone archetype phone-document-view: document list with inline PDF

## Context

Phase A of the phone-surface-archetype-family roadmap (spec "The family") ships one `kind: "phone-page"` archetype per phone shape. This one is `phone-document-view`: a document list, a document opened as an inline PDF view, and a share/download action in `PhoneFrame`'s action bar, with loading and error states for the document. Evidence: the behandlungskompass `/portal/dokumente` and the controlling-app report PDFs (decided, phase D). The Rule of 2 is met with one live and one decided consumer, as the spec records. Prefer native browser PDF rendering and the Web Share API over a new dependency. The archetype renders through `PhoneFrame`, never `PageFrame`.

## What to do

- [ ] Write the role-only contract `docs/archetypes/phone-document-view.md` (rules 2–3 of `docs/RULES.md`): no Tailwind classes, no primitive names, no consumer names. Roles: document list, inline PDF view, share/download in the action bar, document loading and error.
- [ ] Ship typed primitives in `src/components/archetypes/phone-document-view/`, exported as `design-baseline/archetypes/phone-document-view`, rendering through `PhoneFrame`; use native browser PDF rendering and the Web Share API (with a download fallback) and add no new dependency.
- [ ] Add the gallery demo `src/examples/phone-document-view-demo.tsx` showing every documented state (living-demos convention): list, open document, document loading, document error, and loading/empty/error through the shared state view.
- [ ] Add the `docs/archetypes/MANIFEST.json` entry with `kind: "phone-page"` and `promoted_from` naming the behandlungskompass `/portal/dokumente` shape and the controlling-app report PDFs (decided); bump the package minor, taking the next free minor at rebase time.
- [ ] Cover it in `npm run check:viewports` at phone, strict; record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- `design-baseline/archetypes/phone-document-view` resolves and the MANIFEST lists it with `kind: "phone-page"`.
- The demo renders the list, an open inline PDF with the share/download action in the action bar, and the loading and error states of a document through the shared state view.
- Every tap target measures at least 44px, and `npm run check:viewports` passes at phone strictly.
- The contract contains no Tailwind classes, no primitive names and no consumer names; `npm test` and `npx tsc --noEmit` pass, and `package.json` gains no new dependency.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — the roadmap this ticket belongs to
- [Design spec](/docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md) — "The family" row for this archetype
