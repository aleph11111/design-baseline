---
area: tooling
opened: 2026-12-10
status: ready
value: normal
model: sonnet
model_reason: "one tracked file mode plus a small mode-assertion test; cause established (bin target tracked as 100644)"
conventional_hours: 1.5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# design-baseline-playwright bin target is not tracked as executable

## Context

After `npm install` of the `design-baseline` git-tag package in a consumer (seen in controlling-app `frontend`), `node_modules/design-baseline/bin/design-baseline-playwright.mjs` is not executable, so `npx design-baseline-playwright` and the visual suite fail until someone runs `chmod +x` by hand. On `origin/main` the `package.json` `bin` entry `design-baseline-playwright` points at `bin/design-baseline-playwright.mjs`, which is tracked as mode `100644` (verified with `git ls-tree origin/main bin/`), while its sibling `bin/new-page.mjs` is `100755`. The file already carries the `#!/usr/bin/env node` shebang, so the exec bit is the only thing missing. Consumers install from a git tag (`github:aleph11111/design-baseline#vX`), where the extracted file keeps its git mode.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Set `bin/design-baseline-playwright.mjs` to mode `100755` in git (`git update-index --chmod=+x bin/design-baseline-playwright.mjs`).
- [ ] Add one small check (a vitest or a node script run by `npm test`) that reads every `bin` target from `package.json` and asserts `git ls-files -s <target>` reports `100755`, so a future bin cannot regress.
- [ ] Cut the fix into the next package tag so consumers pick it up on their next version bump.

## Acceptance

- `git ls-files -s bin/design-baseline-playwright.mjs` shows mode `100755` on `origin/main` after the change.
- A fresh `npm install` of the package from the new git tag yields an executable `node_modules/design-baseline/bin/design-baseline-playwright.mjs`, and `npx design-baseline-playwright` runs without a manual `chmod`.
- Every `bin` target in `package.json` is tracked as `100755`, and the new check fails when any one of them is `100644` (no other bin target is left non-executable).

## Related

- [[playwright-bin-linux-root-owned-output]]
- [[playwright-bin-docker-args-passthrough]]
- [[archetype-package-installable]]
- [PACKAGE.md](/docs/PACKAGE.md) — packaging contract
