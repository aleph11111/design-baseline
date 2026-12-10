---
area: layout
opened: 2026-12-10
status: ready
value: normal
model: sonnet
model_reason: "scoped change to one shared hook with an established React primitive (useSyncExternalStore) and a clear repro"
conventional_hours: 2
conventional_hours_by: agent
depends_on: [pageframe-toolbar-collapse-below-xl]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# useBelow hook seeds its initial state synchronously from matchMedia

## Context

`src/hooks/use-mobile.ts`: `useBelow()` (introduced with the below-`xl` ToolbarBand collapse, v0.104.0) starts its state as `undefined`, which reads `false`, and only sets the real value inside `React.useEffect`. The first paint at 768-1279px therefore shows the inline desktop `ToolbarBand` (`src/components/layout/ToolbarBand.tsx`) and snaps to the filter-sheet band after the effect runs: a layout jump on every tablet / narrow-laptop mount (before v0.104.0 only below `md`). `useIsMobile` in the same file has the identical `useState<boolean | undefined>(undefined)` + effect shape (and is read by `CrudDialogSheet`, `TransactionDocumentShell`, `ToolbarBand`, `ui/sidebar.tsx`, `ui/toolbar-band.tsx`), so a phone gets the same desktop-first flash.

Repro: open gallery `#/l/page-frame` at 1024px and watch the first frame.

Note: on the ref this was filed from (`origin/main` at v0.103.0) `useBelow` is not yet present; it lands with `pageframe-toolbar-collapse-below-xl`. Re-read the file on current `main` before editing.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `src/hooks/use-mobile.ts`, replace the `useState(undefined)` + `useEffect` seed with `React.useSyncExternalStore`: subscribe to `matchMedia(query)` `change`, `getSnapshot` returns `window.matchMedia(query).matches`, `getServerSnapshot` returns `false`. React ^19 is the package's peer (`package.json`), and the server snapshot keeps SSR/hydration markup identical to the desktop first render, so there is no hydration mismatch.
- [ ] Route both `useBelow` and `useIsMobile` through that one implementation so the fix is made once.
- [ ] Keep the jsdom guard: when `window.matchMedia` is not a function, the snapshot is `false` and subscribe is a no-op (consumer test suites rendering a `PageFrame`, per the existing comment).
- [ ] Extend `src/hooks/use-mobile.test.tsx` with a first-render assertion; bump `package.json` and add the matching `CHANGELOG.md` entry (`scripts/verify-package-version.mjs`).

## Acceptance

- With `matchMedia` stubbed to match, the first render of a component calling `useBelow` / `useIsMobile` returns `true`, with no intermediate `false` render (the test records every render value).
- With `matchMedia` absent (jsdom), both hooks return `false` and do not throw.
- A `change` event on the media query list still updates the value, and unmount removes the listener.
- No other hook or caller in `src/` keeps an `undefined`-then-effect media-query seed; `useBelow` and `useIsMobile` share one implementation.
- The gallery `#/l/page-frame` at 1024px shows the filter-sheet band on the first frame, with no inline-to-sheet snap.

## Related

- [[pageframe-toolbar-collapse-below-xl]] — must ship first: it introduces `useBelow`, the hook this ticket changes
- [[test-gap-use-is-mobile-zero-tests]] — added `src/hooks/use-mobile.test.tsx`, the test file to extend
- [[pageframe-mobile-filter-sheet]] — the filter-sheet band whose first-paint is affected
