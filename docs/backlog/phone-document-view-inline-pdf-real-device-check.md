---
area: archetypes
opened: '2026-12-10'
status: ready
needs_human: real Android Chrome + real iPhone Safari (an agent has no physical phones)
value: normal
conventional_hours: 3
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Verify phone-document-view inline PDF on real phones

## Context

`src/components/archetypes/phone-document-view/PhoneDocumentView.tsx:117` (on the unmerged branch `feat/phone-surface-document-view`, ticket [[phone-surface-document-view]]) renders the open document through `<object type="application/pdf">` with an "Open PDF" link as fallback. The role is an inline PDF view on the phone surface, but mobile browsers handle embedded PDFs unevenly: mobile Chrome on Android may skip the embed and show only the fallback link, and iOS Safari may render only the first page. If that holds, the archetype's "inline PDF view" role is weaker on phones than the demo suggests. This is unverified so far: nobody has opened the demo on a real device. The original ticket chose native rendering to add no dependency (its Acceptance), so any renderer fix has to stay behind an optional prop and must not become a default dependency.

The archetype has since merged (#959, v0.92.0): `PhoneDocumentView.tsx` is on `origin/main` and still uses native `<object>`; this check is still open. An agent session cannot do it, so it waits for a human with the two devices; the human reports device/OS/browser/page counts/screenshots and the session writes the PR description (and the follow-up ticket if a device shows only the fallback or first page).

## What to do

- [ ] Open the `phone-document-view` gallery demo's open-document state on a real Android phone (Chrome) and a real iPhone (Safari) with a multi-page PDF; record per device whether the embed renders, how many pages are scrollable, and whether only the fallback link shows.
- [ ] Write the findings into the PR description, with device, OS and browser versions, and screenshots.
- [ ] If either device shows only the fallback link or only the first page, specify a better inline path in a follow-up ticket: a page-by-page or canvas renderer behind an optional prop on `PhoneDocumentView`, keeping the native `<object>` as the default and adding no default dependency (matches [[phone-surface-document-view]] Acceptance); a library choice that adds a dependency gets its own ADR.
- [ ] If both devices render every page inline, close this ticket with the evidence and change nothing in the archetype.

## Acceptance

- The PR description lists, for one Android Chrome and one iOS Safari device, whether the embedded PDF renders and how many pages are reachable.
- When any device shows only the fallback link or only the first page, a follow-up ticket exists naming the optional-prop renderer path, and `package.json` is unchanged by this ticket.
- When both devices render all pages inline, the archetype source is unchanged and the ticket closes with that evidence.

## Related

- [[phone-surface-document-view]] — ships the archetype this ticket verifies
- [[phone-surface-archetype-family]] — parent roadmap
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — Two surfaces: work surface and phone surface
