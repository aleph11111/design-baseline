---
area: tooling
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 6
conventional_hours_by: agent
model: sonnet
model_reason: "approved deletions and one small helper; unchanged baselines are the guard"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Unused demo apps go and gallery demos read state one way

## Context

Batch G of the 2026-12-26 code-health session (operator approved, including both file deletions). Nothing here ships in the package.

- `src/examples/DemoNextApp.tsx` and `src/examples/DemoViteApp.tsx` are imported nowhere; `tsconfig.json:27-28` even excludes them from the typecheck. `README.md:38-39` and `docs/ARCHITECTURE.md` still list them.
- About a dozen demos in `src/examples/` parse `window.location.hash` by hand, each in its own way, to read `state` or `variant`.
- `src/examples/form-page-demo.tsx:283-500` wires form fields by hand although React Hook Form passes `field`.
- `gallery/layout-demos.tsx` has 1440 lines, and `PageFrameDemo` is its largest self-contained part.
- `SegmentedControlDemo` in the gallery repeats what other demos already show.

## What to do

- [ ] Delete `DemoNextApp.tsx` and `DemoViteApp.tsx`, their `tsconfig.json` excludes, and their rows in `README.md` and `docs/ARCHITECTURE.md`.
- [ ] Add `demoParam(name)` in `src/examples/demoParam.ts` with a test, reading the hash and not the router, and use it in the demos that parse the hash.
- [ ] Keep the special cases: the `variant` / `state` alias in the phone-thread demo and the `list-*` mapping in the phone-document-view demo.
- [ ] Use React Hook Form's `field` in `form-page-demo.tsx`.
- [ ] Move `PageFrameDemo` into its own file under `gallery/`, keeping every `data-testid`.
- [ ] Delete `SegmentedControlDemo` and its registry entry, after checking that no check script or baseline opens it.

## Acceptance

- A grep for `DemoNextApp` and `DemoViteApp` returns no hits outside the CHANGELOG, dated reports and backlog tickets.
- Every demo URL the check scripts and screenshot specs open renders the same state as before.
- The screenshot baselines are unchanged.
- `npx tsc --noEmit`, `npm test` and `npm run gallery:build` exit 0, and the CI statuses `check` and `screenshots` are green.

## Related

- [[story-coverage-demo-app-dashboard-route-serves-no-story]] — wartet auf diese Karte: the route it covers is deleted here
- [[story-coverage-demo-app-customers-route-serves-no-story]] — wartet auf diese Karte: the route it covers is deleted here
- [[story-coverage-demo-app-documents-route-serves-no-story]] — wartet auf diese Karte: the route it covers is deleted here
- [[phone-document-view-demo-shared-state-names]]
- [[refactor-gallery-demo-registry-derive-from-manifest]]
