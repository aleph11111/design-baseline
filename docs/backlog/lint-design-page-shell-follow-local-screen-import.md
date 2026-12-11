---
area: tooling
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 5
conventional_hours_by: agent
model: sonnet
model_reason: "scoped extension of one existing rule (findPageShellIssues) following the loadPageShells pattern; the design (one level of local import) is given in the thought"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# lint-design page-shell rule follows one local import for server pages

## Context

The `page-requires-archetype-shell` rule (`pageShell: true` in `_adherence.json`, `findPageShellIssues` in `scripts/lint-design.mjs`) reads one file's text and requires a direct `kind: "page"` / `kind: "phone-page"` archetype import. It cannot see the Next.js App Router pattern where a server `page.tsx` renders a client `*-screen.tsx` that imports the archetype. The server page cannot import the archetype itself because the archetypes need client callbacks (`onBack`, `renderLink`). Consumer behandlungskompass therefore keeps six portal `page.tsx` files permanently excluded from the rule in its `_adherence.json` (its `phone-surface-portal` work, PR #360), and `phoneSurface` covers only the `*-screen.tsx` files, so the waiver list grows with every new portal page. The fix is for the rule to follow one level of local import. Note `FILE_CHECKS.pageShell` currently receives only `(text, rule, fileRel)` with no filesystem access, so the check needs the file's directory (or root) passed in to resolve `./x-screen`.

## What to do

- [ ] In `scripts/lint-design.mjs`, make a page file pass when it default-exports a component that renders a local module (relative `./` or `../` import) which itself imports exactly one `kind: "page"` or `kind: "phone-page"` shell; resolve only that one level, no recursion, and keep the zero-dependency text-match approach (per [ADR-0003](/docs/adr/0003-adherence-lint-zero-dep-scanner.md)).
- [ ] Pass the resolving context (file path / root) into `FILE_CHECKS.pageShell` so `findPageShellIssues` can read the imported module; a local import that does not resolve, or resolves to a module with no or several archetype shells, leaves the existing error in place.
- [ ] Mark the new text-match ceiling with a `ponytail:` comment (an import that is not the rendered component still counts; upgrade path: parse the default export) next to the existing ceiling note.
- [ ] Add fixtures to `scripts/lint-design.test.mjs` beside the existing `page-requires-archetype-shell` block: a server `page.tsx` importing `./x-screen.tsx` that imports `PhoneDetailStackShell`, a page importing a screen with no archetype, and a screen importing two shells.
- [ ] Document the server-page + client-screen pattern in `docs/CHOOSING-A-SURFACE.md`, and update the rule description in `docs/PACKAGE.md` (the `page-requires-archetype-shell` example at line 459).
- [ ] Add a `CHANGELOG.md` entry and bump the package version by one minor (currently 0.116.0 in `package.json`).

## Acceptance

- A fixture server `page.tsx` importing `./x-screen.tsx`, which imports `PhoneDetailStackShell`, returns no `page-requires-archetype-shell` hit and needs no exclusion or `grandfathered` entry.
- A fixture page importing a local screen that imports no archetype shell still reports the `imports no kind: "page" archetype shell` error.
- A fixture page whose screen imports two archetype shells still reports an error, and a page whose local import chain is two levels deep (page imports a module that imports the screen) is not followed.
- `docs/CHOOSING-A-SURFACE.md` shows the server-page + client-screen pattern, and `CHANGELOG.md` and `package.json` show the minor bump.
- behandlungskompass can delete its six `page.tsx` exclusions after bumping `design-baseline` (follow-up filed there, not part of this ticket).

## Related

- [[page-requires-archetype-shell-no-pageframe-alone]] — introduced the rule and its `findPageShellIssues` shape
- [[phone-surface-lint-design]] — added `phoneSurface`, whose `*-screen.tsx`-only coverage this removes the need to widen
- [[lint-design-include-reachability-guard]] — neighbouring `lint-design` scan-scope guard
- [[adherence-lint-route-page-archetype-import-rule]] — earlier discarded draft of the route-page rule
- [ADR-0003](/docs/adr/0003-adherence-lint-zero-dep-scanner.md) — zero-dep scanner constraint
