---
area: tooling
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 5
conventional_hours_by: agent
model: sonnet
model_reason: "scoped extension of one existing rule following the loadPageShells/findPageShellIssues pattern; design settled in the spec"
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# Teach the pageShell lint rule the phone surface

## Context

Phase A of roadmap `phone-surface-archetype-family` (spec section "Lint"). `scripts/lint-design.mjs` already enforces one `kind: "page"` shell per page file through the `pageShell` rule (`findPageShellIssues`, `loadPageShells`, shrink-only `grandfathered`, `// archetype-gap:` waiver). The phone surface needs the same guarantee for `kind: "phone-page"` shells, inside that rule, not as a new rule type.

Consumers declare the phone surface with one new rule-config key, `phoneSurface: [<file globs>]`, for example brickshop-manager `["src/pages/Mobile*.tsx", "src/pages/Box*.tsx"]` or behandlungskompass `["src/app/(portal)/portal/**/page.tsx"]`. This is the only phone-surface declaration a consumer writes. A new `loadPhoneShells` sits next to `loadPageShells` (`scripts/lint-design.mjs`, around line 401) and reads the `kind: "phone-page"` slugs from the installed MANIFEST by the same resolution order. The ticket is independent of the `PhoneShell` ticket and every archetype ticket: before any phone archetype ships the list is empty and every `phoneSurface` file fails with the no-fit message naming skill `choosing-a-page-archetype`; tests use fixture files and a fixture MANIFEST.

## What to do

- [ ] Add `loadPhoneShells(root, manifestPath)` beside `loadPageShells` in `scripts/lint-design.mjs`, returning the `kind: "phone-page"` slugs from the same MANIFEST resolution order, and export it.
- [ ] Add the optional `phoneSurface` glob list to the `pageShell` rule config, compiled with the existing glob compiler (`compileGlobs`/`compileRules`), and pass the phone slugs into `findPageShellIssues`.
- [ ] A file matching `phoneSurface` must import exactly one phone-page shell (`design-baseline/archetypes/<phone-slug>`), no `kind: "page"` shell, and never `PhoneFrame` directly; each violation reports its own message.
- [ ] A file outside `phoneSurface` that imports a phone shell fails with "phone archetype on a work-surface page".
- [ ] With an empty phone-page list every `phoneSurface` file fails with the no-fit message naming skill `choosing-a-page-archetype`.
- [ ] Leave the `// archetype-gap:` waiver and the shrink-only `grandfathered` list behaving unchanged for phone files; update the rule's header comment block in `scripts/lint-design.mjs`.
- [ ] Add cases to `scripts/lint-design.test.mjs` and `scripts/lint-design-core.test.mjs` using fixture files and a fixture MANIFEST (never the real one).
- [ ] Document `phoneSurface` in `docs/PACKAGE.md`, section "The page-shape rule (`pageShell`)".

## Acceptance

- A `phoneSurface` file with no phone shell import fails.
- A `phoneSurface` file importing a `kind: "page"` shell fails.
- A `phoneSurface` file importing two phone shells fails.
- A `phoneSurface` file importing exactly one phone shell passes.
- A non-`phoneSurface` file importing a phone shell fails with "phone archetype on a work-surface page".
- A direct `PhoneFrame` import in a `phoneSurface` file fails.
- With an empty phone-page list in the fixture MANIFEST every `phoneSurface` file fails with the no-fit message.
- The existing page-shape tests are unchanged and `npm test` passes.

## Related

- [[phone-surface-archetype-family]] — the roadmap this ticket belongs to
- [ADR-0003](/docs/adr/0003-adherence-lint-zero-dep-scanner.md) — adherence lint is a zero-dependency offline scanner
- [docs/PACKAGE.md](/docs/PACKAGE.md) — "The page-shape rule" to extend
- [[adherence-lint-layout-scope-gap]] — prior extension of the same scanner's rule scoping
