---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "additive optional slots on a shipped phone-page archetype; the two slots are named by the consumer report and follow the existing upload.error pattern"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# Archetype gap: phone-document-view intro text and upload success

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/dokumente/page.tsx` on design-baseline v0.110.0 (patient documents, phone surface). The page had an intro paragraph above the upload form explaining that the practice reviews every upload before anything is taken over, and a status line "Hochgeladen. Ihre Praxis sieht es sich an." after a successful upload. `phone-document-view` v1.1 (`src/components/archetypes/phone-document-view/PhoneDocumentView.tsx`, contract `docs/archetypes/phone-document-view.md`, roles 7–9) has the upload form and row status badges, but no slot for descriptive text above the form and no success feedback: `PhoneDocumentUpload` carries only `error`. Per the baseline rule (ships first, consumer never hand-rolls), both are added to the existing archetype, not a new one.

## What to do

- [ ] Add an optional `intro` node to `PhoneDocumentView`, rendered above the upload form when `upload` is set; it is plain descriptive text and takes no action.
- [ ] Add an optional `success` node to `PhoneDocumentUpload`, rendered with `role="status"` in the place `upload.error` occupies (above the pinned action, mirroring the error), so a screen reader announces it.
- [ ] Make `success` and `error` mutually exclusive in the render: when both are set, `error` wins.
- [ ] Extend `docs/archetypes/phone-document-view.md` role 7 (role-only wording, no class names) and bump the archetype version and MANIFEST entry per `docs/RULES.md`.
- [ ] Extend the sandbox demo `src/examples/phone-document-view-demo.tsx` so both slots are visible, per the living-demos convention, and extend `PhoneDocumentView.test.tsx`.

## Acceptance

- With `intro` set and `upload` set, the intro renders above the form; without `upload` the intro does not render.
- With `upload.success` set, a `role="status"` element shows the node above the action; it is absent when `success` is unset.
- When both `success` and `error` are set, only the error shows.
- `intro` and `upload.success` unset renders unchanged from v1.1, and `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass.

## Related

- [[archetype-gap-phone-document-list-upload-status]] — shipped the upload form and row status this extends
- [[phone-surface-document-view]] — original archetype ticket
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model
