# PACKAGE.md — installing the design-baseline as a source package

The Design Baseline can be consumed as a **git source package** instead of a `cp -R`
copy. A consumer adds one dependency line and four wiring lines:

```
"design-baseline": "github:aleph11111/design-baseline#vX.Y.Z"
```

Everything below is load-bearing — each line was proven in a throwaway Vite +
Tailwind 4 consumer (tag `v0.2.0`, `@tailwindcss/postcss` pipeline) that imports
`DetailOverviewShell` from `design-baseline/archetypes/detail-overview` and applies
the wiring. The matrix at the bottom shows both CSS lines failing independently.
A Vite consumer also needs the dev-server pieces documented in
*▸ Vite consumers — dev server* — the four wiring lines give a green
`vite build` and `tsc`, but `vite dev` breaks in two places that section
covers.

> The package ships **source** (`.tsx` / `.ts`), never compiled JS or CSS. The
> consumer's own toolchain transpiles the TypeScript and compiles every Tailwind
> class from source. This is the whole answer to the "Compiled-CSS version skew"
> hazard in `STACK.md` (hazard 3) — there is no compiled bundle to drift out of
> sync. See the correction there.

## The four wiring lines

### 1. `package.json` — pin the tag

A git dependency against a tag, so a bump re-pins one tag and the consumed commit
is pinned (P7 of the spec — no registry publish). Crossing a MAJOR is not a
one-line change: read the migration notes below first. Replace `vX.Y.Z` with the
newest tag, never a version copied from a doc:

```
git ls-remote --tags --refs origin 'v*' | cut -f2 | sed 's|refs/tags/||' | sort -V | tail -1
```

(or `package.json` `"version"` on `main`; `--refs` drops the peeled `^{}` lines and
`cut` keeps `sort -V` off the SHA column).

Tags are created automatically: `.github/workflows/tag-version.yml` pushes an
annotated `v<version>` tag on the merge commit whenever a `package.json` `"version"`
bump lands on `main` — never tag by hand. A run that failed or was never triggered
can be backfilled via that workflow's `workflow_dispatch`, given the merged bump
commit's SHA (rejected unless it is an ancestor of `origin/main`).

Tag immutability is enforced by GitHub, not only by the workflow's `ls-remote`
guard: repository ruleset `release-tags-immutable` blocks update and deletion of
`refs/tags/v*` (creation stays open for the workflow), and `main-protected` blocks
force-push and deletion of `main` and requires a pull request (0 required
approvals, so `/ship` auto-merge works). Neither has a bypass actor; to correct a
bad release, bump to a new version rather than moving a tag.

```jsonc
// package.json
"design-baseline": "github:aleph11111/design-baseline#vX.Y.Z"
```

**Adding or re-pinning is an install command, not a hand edit.** Editing the `#vX.Y.Z`
suffix and running plain `npm install` exits 0 but keeps the existing
`package-lock.json` entry, so `node_modules` stays on the old commit. Run:

```
npm install 'design-baseline@github:aleph11111/design-baseline#vX.Y.Z'
```

then confirm the new version landed — the output must show the new version:

```
grep '"version"' node_modules/design-baseline/package.json
```

**Re-pinning across v0.17.0 changes phones with no code change.** From v0.17.0 an
`AppShell` without a `density` prop is touch below `md`: its controls grow from
36px to the 44pt step on phones, and small boxes (checkboxes, switches, row
action triggers) get a 44pt hit area. Desktop renders are unchanged. Check the
consumer's phone screens after the bump; `density="default"` opts back out
(STYLE.md "App touch density").

**Re-pinning across v0.99.0 changes touch tablets the same way.** From v0.99.0
the unset density is also touch on a coarse primary pointer (`(pointer:
coarse)`): a touch tablet gets 44pt controls and the roomy surface step.
Fine-pointer desktops and laptops are unchanged; `density="default"` opts out.

`react` / `react-dom` are the package's **peer dependencies** (`^19`) — the
consumer brings its own. The Radix set and the rest of the primitive stack are
real `dependencies` and install with the package; do not duplicate them.

### 2. `tsconfig.json` — point the component directories at the package (C2/C3)

The package **owns** `src/components/ui/`. A consumer re-points the `ui/` alias to
a **two-entry array, project first**: the project's own copy resolves first, so a
file the consumer keeps (a triaged fork, a consumer-only primitive — see
*▸ Migrating a vendored consumer*) **shadows** the package's copy without moving a
single import — and the package's own copy is what gets compiled. Ordering matters:
the three more-specific `@/components/...` entries come **before** `@/*`.

```jsonc
// tsconfig.json — more specific paths first; ui/ array project-first (C2)
{
  "compilerOptions": {
    "paths": {
      "@/components/ui/*": [
        "./src/components/ui/*",
        "./node_modules/design-baseline/src/components/ui/*"
      ],
      "@/components/layout/*": [
        "./src/components/layout/*",
        "./node_modules/design-baseline/src/components/layout/*"
      ],
      "@/components/archetypes/*": [
        "./src/components/archetypes/*",
        "./node_modules/design-baseline/src/components/archetypes/*"
      ],
      "@/*": ["./src/*"]
    }
  }
}
```

The package owns `ui/`, `layout/` and `archetypes/`, so all three get the blanket
two-entry re-point. `lib/`, `hooks/` and `utils/` get **no** entry (C3): after
`pkg`'s relativization the package resolves its own internals by relative import and
never through `@/`, so an alias re-point would only make the package's own source
resolve *back into the consumer's* `src/`. (Donor-dev-only internals like
`utils/logger` likewise stay consumer-local.)

This narrows ADR-0004's "`ui/` stays vendored" clause for projects that adopt an
archetype (not just the shell) — recorded in `docs/audits/` as a distribution-layer
note. The two-entry `ui/` array is what makes the narrowing safe: a consumer that
keeps a fork shadows it as a project file rather than having to delete `ui/`
wholesale.

### 3. the project's own `tokens.css` — import the layer + `@source` the package

Two independently load-bearing lines. The `@import` loads the donor-owned token
layer (its `@theme` is what the candidate classes resolve against); the `@source`
tells Tailwind to scan the package's source so un-imported component classes are
still emitted. Tailwind 4 does **not** scan `node_modules` on its own — `@source`
is a hard requirement, not a courtesy.

```css
/* the project's own tokens.css (here at src/styles/tokens.css) */
@import "design-baseline/tokens.layer.css";
@source "../../node_modules/design-baseline/src";
```

The `@source` path is **relative to the CSS file that imports it**, not to the
project root: for a `tokens.css` sitting at `src/styles/`, the package is two
levels up — `../../node_modules/...`. (The greenfield proof at the bottom used the
one-deep form from a root-level stylesheet; a consumer at the common `src/styles/`
location needs the two-deep form, or Tailwind silently scans nothing.)

The brand half of the tokens (the `:root` / `.dark` HSL values) stays the
consumer's own `tokens.css` — the package does not export the brand `tokens.css`,
so a donor-side default can never silently overwrite the brand palette. The same
brand file is where a project binds its own faces: a `@theme` re-declaration of
`--font-sans` / `--font-mono` appended to it (the donor ships a commented FONT
BINDING block there, ready to uncomment) is the supported way to override the
house faces — a later `@theme` replaces the layer's value rather than stacking,
and leaving it commented keeps a donor-side face change reaching the project on
a version bump. `docs/STYLE.md` §Typography documents the same seam.

### 4. `next.config.js` — `transpilePackages` (Next consumers only)

Next skips `node_modules` by default; opt the package in so its `.tsx` is
transpiled by the consumer's build. Vite/webpack consumers that already resolve
`.tsx` do not need this.

```js
// next.config.js — Next consumers only
module.exports = {
  transpilePackages: ["design-baseline"],
}
```

## Scaffolding a new page

A new page should start conformant instead of being copied from a neighbouring
page along with that page's drift. The package ships a generator for this:

```bash
npx design-baseline new-page <archetype> <Name> [--out <dir>] [--register <cmd>]
# e.g. npx design-baseline new-page list-with-detail Supplier --out src/pages
```

It writes `<dir>/<Name>Page.tsx` (never overwriting). The page imports its own
`design-baseline/archetypes/<slug>` plus consumer-local paths only (react,
react-hook-form, and the project's `@/components/ui/*` alias from wiring line 2,
for `state-view`). It renders the loading, error and empty branches: through the
shell's state props where the shell owns them, and through `StateView` where the
page or widget owns them. The exceptions are the planes a contract puts
elsewhere:
- detail-overview and matrix-grid take resolved data as props, because their
  loading and error are route-owned. A missing detail entity is the route's
  `notFound()`.
- form-page has no loading plane, because its initial values resolve before it
  renders, and no empty plane.
- import-wizard starts from user input, so it has no page-level loading or
  empty plane.
- calendar shows an empty day as `emptyDayLabel`.

`scripts/new-page.test.mjs` enforces this list. Its data sits
behind a local stub (`use<Name>…()` / `save<Name>()`) to replace. `npx design-baseline new-page --help` lists the
archetypes that have a template.

Route registration is the consumer's: pass `--register <cmd>` and the command
runs after the file is written, with `DESIGN_BASELINE_PAGE_ARCHETYPE`,
`DESIGN_BASELINE_PAGE_NAME` and `DESIGN_BASELINE_PAGE_FILE` in its environment
(e.g. a script that adds the `<Route>` and the route-registry entry). A failing
command fails the generator with its exit code and removes the page, so the same
command can be re-run once the script is fixed. For that re-run to be safe, the
register script must be idempotent: skip an edit that is already present, so a
run that failed halfway through does not add the `<Route>` a second time.

## Vite consumers — dev server

Wiring lines 1–3 give a green `vite build` and a green `tsc` (line 4,
`transpilePackages`, is Next-only). `vite dev` still
breaks in two places the static checks never touch, because the dev server
routes every bare import through a dependency pre-bundle (`optimizeDeps`) that
`vite build` does not use — and the pre-bundler cannot express a fallback
array the way tsconfig `paths` can. Both fixes were found in the
brickshop-manager cutover (2026-09-25) and shipped as a package export —
`design-baseline/vite/design-baseline-ui` (`designBaselineUi` +
`designBaselineDeps`), so the consumer never vendors its own copy. A
greenfield `vite dev` proof of the whole shape is at the bottom of this file.

```ts
// vite.config.ts
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { designBaselineDeps, designBaselineUi } from "design-baseline/vite/design-baseline-ui";

// import.meta.dirname, not __dirname: a Vite 8 config loads through Node's
// native ESM loader, which has no __dirname.
export default defineConfig({
  plugins: [designBaselineUi(import.meta.dirname), react(), tailwindcss()], // order: plugin, then the app's own plugins
  resolve: {
    // The `@` alias must NOT match `@/components/ui/` — the alias phase runs
    // before every plugin (including enforce: "pre"), so a plain `@/ → ./src/`
    // mapping would resolve `@/components/ui/*` straight into app/src and fail
    // on any leaf the app deleted (wiring line 2 resolved it to the package
    // instead). The negative lookahead carves `@/components/ui/` out and hands
    // it to the designBaselineUi plugin; everything else keeps the ordinary
    // mapping.
    alias: [{ find: /^@\/(?!components\/ui\/)/, replacement: path.resolve(import.meta.dirname, "./src") + "/" }],
    // The package is excluded from pre-bundling, so its `react` import is
    // served from source while the app's `react` is its pre-bundled instance —
    // two module instances in the browser. Without this dedupe the tree dies
    // with "Invalid hook call … more than one copy of React".
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    exclude: ["design-baseline"],
    include: designBaselineDeps(),
  },
});
```

**Why the `optimizeDeps` exclude/include pair.** The exclude stops Vite
pre-bundling the package — it ships source, and pre-bundling an archetype
entry would inline a second copy of the package's `ui/` leaves (duplicate React
contexts) next to the copies the resolver serves. But an excluded package is
never crawled, so its Radix / `cmdk` / `react-day-picker` imports are then
served un-bundled — and one of those chunks imports CJS `react/jsx-runtime`
raw, which fails in dev with `does not provide an export named 'jsx'` (a blank
page). The include makes Vite pre-bundle those runtime deps instead. They must
be the nested `<package> > <dep>` form (`design-baseline > @radix-ui/react-dialog`,
not the bare name): under pnpm's strict layout the package's own deps are not
resolvable from the consumer's `node_modules`, and a bare name there would be
skipped just like the missing case. `designBaselineDeps()` reads the installed
`dependencies` from the package's own location (the helper ships inside the
package, so no root argument — flat npm, hoisted workspaces, and pnpm alike),
derives the nested names from the package's own `name`, and drops
`tw-animate-css` (CSS-only — it has nothing to pre-bundle as a JS dep), so a
tag bump that adds a dep needs no edit.

**Why `dedupe: ["react", "react-dom"]`.** The exclude and the include together
split React across two module instances: the excluded package's `react` import
is served from source (`node_modules/react` straight from `node_modules/`),
while the app's `react` resolves to the pre-bundled instance. Same version,
two instances — each with its own `__SECRET_INTERNALS` singleton — so any
component that mounts a package leaf inside the app tree throws
`Invalid hook call … more than one copy of React`. `resolve.dedupe` collapses
both spellings onto one pre-bundled instance. The split was first measured on a
plain real-dir install; it is a property of the exclude/include pair, not of
any install layout.

**The project-first `ui/` resolver.** `designBaselineUi` is an
`enforce: 'pre'` resolver that tries `src/components/ui/<name>` first and falls
back to `node_modules/design-baseline/src/components/ui/<name>` — the runtime
twin of wiring line 2's two-entry `ui/` array. A kept fork or a consumer-only
`ui/` file shadows the package exactly as the tsconfig array promises at
typecheck time; anything else resolves to the package's copy. Without it, the
negative-lookahead alias has nothing left to do with `@/components/ui/*` and
every import of a deleted leaf is an unresolved module. The helper ships as
plain `.mjs` (Node tooling, loaded from `node_modules` by the config loader)
because Node refuses to strip types from `.ts` files under `node_modules`
(`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`), which kills a Vite 8 consumer
whose config loads through the native loader.
Its types ship beside it as `design-baseline-ui.d.mts`, which TypeScript finds
by extension substitution — a node-typed `vite.config.ts` type-checks the import
with no ambient `declare module`.

**The opt-in `layout/` resolver.** `designBaselineLayout` is the same
resolver for `@/components/layout/*` (the runtime twin of the `layout/` array).
Add it to `plugins` only when the `@` alias also carves out
`@/components/layout/` — e.g. `/^@\/(?!components\/(?:ui|layout)\/)/` — so a
consumer can delete layout leaves the package ships; with the plain
ui-only lookahead above the alias resolves `layout/` first and the plugin is
never consulted.

## The enforcement stack — four gates, cheapest first

The installed package keeps its guarantees only if the consumer can't silently
drift. The contract a project takes on with the package, in mechanical order:

| Gate | Catches | Mechanism | When |
|------|---------|-----------|------|
| 1. Types | wrong props, wrong variants | vendored `.d.ts` / package types, `tsc --noEmit` | on save / CI |
| 2. Adherence lint | surface choice (every page renders one `kind: "page"` archetype shell, never `PageFrame` alone — the `pageShell` rule below), literal Tailwind palette classes, weak focus rings, raw `<h1>`/`<table>`/`<button>`/`<input>`/`<select>`/`<textarea>`, inline figure formatting (`no-inline-number-format` — figures route through `formatFigure`, `design-baseline/lib/format`), hand-rolled searchable pickers (`hand-rolled-combobox` — the rule below) | `scripts/lint-design.mjs` (zero-dep scan, tag + regex rules in `_adherence.json`) | pre-commit + CI |
| 3. Visual baselines | drift the linter can't see (spacing, chrome, states) | Playwright `toHaveScreenshot()` per archetype page, at each of the four devices — `projects: playwrightProjects` from `design-baseline/testing/devices` (`desk27` 2560x1440, `laptop14` 1512x982 @2x, `tablet` 1180x820 @2x touch, `phone` 390x844 @3x touch; STYLE.md "The devices"), never a hand-typed viewport — rendered only inside the pinned image (`design-baseline/testing/docker`, run through `npx design-baseline-playwright`; setup below) | CI |
| 4. Review against docs | which shell fits (the lint only proves one is used), placement, navigation model | `SURFACES.md` + `PLACEMENT.md` + `CHOOSING-A-SURFACE.md` as the review checklist | PR review |

Gates 1–3 are mechanical; gate 4 is human but checklist-driven. A rule that lives
only in prose (gate 4) and keeps being violated should be pushed down the stack —
into the lint config (gate 2) or a snapshot (gate 3) — so it stops costing
review attention. The two-way feedback loop that feeds gate 2 (project scars
upstream, donor changes downstream) is documented in
[`docs/PROMOTION-RADAR.md`](PROMOTION-RADAR.md).

### Gate 3 setup — layout invariants

The donor's `check:viewports` invariants ship as `design-baseline/testing/invariants`
— call them, never port them (STYLE.md "The devices"):

```ts
import { test } from "@playwright/test";
import { devices } from "design-baseline/testing/devices";
import { assertPageInvariants } from "design-baseline/testing/invariants";

test("orders page", async ({ page }, info) => {
  await page.goto("/orders");
  await page.waitForLoadState("networkidle");
  // the project's device: the triad's `name` (desk27 / laptop14 / phone)
  await assertPageInvariants(page, devices[info.project.name as keyof typeof devices], {
    knownGaps: { tapTargets: "orders-row-actions-touch" }, // code → ticket slug; delete when it ships
  });
});
```

A failure throws one error listing every breach, each prefixed with its code
(`overflow`, `clipped`, `toolbarRows`, `phoneToolbar`, `phoneNav`, `tapTargets`,
`tapOverlap`; `column` / `fullBleed` only when those options are passed).
`knownGaps` downgrades a code to a returned warning naming its ticket, never a
silent pass. The check needs no image baseline, so it runs on any machine; only
screenshot baselines need the pinned image below.

The donor runs two more no-baseline layout guards over the same
`gallery-dist` in its CI `check` job (they are not part of the shipped
package): `npm run check:viewports` — every `kind: page` archetype at the
device triad + the desk-width column steps; and `check:crud-dialog-demo` — the
crud-dialog Two-pane demo body at the triad (sheet `xl` width, the two panes
side by side on the desktops / stacked on phone, no truncated preview text).
They guard the demo, not the consumer — take the triad export and the
invariants, not the scripts.

### Gate 3 setup — screenshot baselines in the pinned image

Baselines are only comparable when every machine renders in the same image, so
a consumer takes the image, the device projects and the runner from the package:

1. Pin Playwright to the image's version exactly:
   `npm install --save-dev --save-exact @playwright/test@<PLAYWRIGHT_VERSION>`
   (`PLAYWRIGHT_VERSION` in `design-baseline/testing/docker`; v0.74.0 ships 1.65.1). The image is pinned by `@sha256` digest; bumping the version means re-resolving it (`docker buildx imagetools inspect <tag>`, the index `Digest:`) and updating `PLAYWRIGHT_IMAGE` and `.github/workflows/check.yml` together — `docker.test.ts` fails if they differ.
2. In `playwright.config`:
   ```ts
   import { defineConfig } from "@playwright/test";
   import { playwrightProjects } from "design-baseline/testing/devices";
   import { assertInPlaywrightImage } from "design-baseline/testing/docker";
   assertInPlaywrightImage(); // a host run refuses instead of writing host pixels
   export default defineConfig({
     projects: playwrightProjects.map(({ name, use }) => ({ name, use: { ...use } })),
     expect: { toHaveScreenshot: { scale: "css", animations: "disabled" } },
     // testDir, webServer, baseURL: the app's own
   });
   ```
3. Self-host the exact Inter build the baselines render with, so no baseline
   depends on a live Google Fonts response. Google intermittently answers the
   css2 `Inter` `<link>` with a *different* build (the `/l/font?kit=` response,
   ~38 KB) rather than the pinned v20 latin woff2; that build renders 12px
   semibold about a pixel wider and pushed ~1 in 8 of the donor's own `[phone]`
   screenshots past the `maxDiffPixelRatio` budget (CI run 41873948155 — 6/6
   failing renders got the kit CSS, 0/46 passing). Vendor the pinned v20 latin
   woff2 (the same file the donor keeps as `gallery/fonts/inter-latin-v20.woff2`)
   into the project (e.g. `public/fonts/inter-latin-v20.woff2`) and declare it
   with `@font-face` — or `next/font/local` on Next — then point the FONT BINDING
   at that local Inter. Baseline renders stay deterministic; the app's
   non-baseline runtime font is a separate concern.
4. Run every screenshot command through the image:
   `npx design-baseline-playwright npx playwright test` (add `--update-snapshots`
   to regenerate). The bin mounts the project at `/work` and keeps a Linux
   `node_modules` on a named volume (`npm ci` when `package-lock.json` changes).
   On a Linux host it runs as your uid:gid (`HOME=/tmp`, npm cache volume at
   `/tmp/.npm`, volumes chowned per run) so nothing it writes is root-owned.
   The bin always passes `--add-host host.docker.internal:host-gateway`, so that
   name resolves on a Linux engine too (a no-op on Docker Desktop). To add any
   other `docker run` args, set `DESIGN_BASELINE_PLAYWRIGHT_DOCKER_ARGS`; it is
   split on whitespace and spliced in before the image name:
   - compose network — `DESIGN_BASELINE_PLAYWRIGHT_DOCKER_ARGS='--network <project>_default'`;
     the tests reach `frontend:3000` / `backend:8000` by service name, no host hop.
   - env pass-through — `DESIGN_BASELINE_PLAYWRIGHT_DOCKER_ARGS='-e VISUAL_BASE_URL -e VISUAL_SEED'`.
   - extra repo-root mount — `DESIGN_BASELINE_PLAYWRIGHT_DOCKER_ARGS="-v $PWD/../_adherence.json:/work/_adherence.json:ro"`
     (double quotes, so your shell expands `$PWD`; the bin itself expands nothing).

   Limit: whitespace splitting cannot carry a path or value containing spaces.
5. In CI, run the job in `container: image: <PLAYWRIGHT_IMAGE>`; the donor's
   `.github/workflows/check.yml` `screenshots` job is the reference.

The donor itself runs this exact setup (`playwright.config.mjs`,
`npm run screenshots`). Bumping Playwright is a donor version bump: the image tag,
the exact pins and the CI job move together (`src/testing/docker.test.ts` fails
if they drift).

### The hand-rolled combobox rule (`handRolledCombobox`)

A searchable picker routes through `ComboboxField`
(`design-baseline/archetypes/raw-combobox`, contract `docs/archetypes/raw-combobox.md`),
never local open + search state over a filtered options list. Enable it in the
consumer's `_adherence.json`:

```json
{
  "id": "hand-rolled-combobox",
  "handRolledCombobox": true,
  "severity": "warn",
  "message": "Use ComboboxField from design-baseline/archetypes/raw-combobox."
}
```

It fires on a file that holds an open-flag `useState`, a search-query `useState`
(`search` / `query` / `filter` / `term`), a `.filter(` referencing that query, and
its own `ArrowDown` or `mousedown` handling — reported at the `.filter(`. A command
palette or other genuine one-off opts out with
`// adherence-ok: hand-rolled-combobox — <reason>` (reason required). It starts at
`warn`; flip it to `error` once the class is clean (ADR-0003 ratchet).

### The page-shape rule (`pageShell`)

`docs/RULES.md` hard rule 12: a consumer page renders exactly one `kind: "page"`
archetype shell, and `PageFrame` alone is never a choice. A consumer enables the
gate by adding one rule to its own `_adherence.json`:

```json
{
  "id": "page-requires-archetype-shell",
  "pageShell": true,
  "include": "frontend/src/app/**/page.tsx",
  "grandfathered": [
    "frontend/src/app/workspace/bankenreporting/page.tsx"
  ],
  "severity": "error",
  "message": "design-baseline RULES.md hard rule 12."
}
```

- **`include`** is the page glob, relative to the repo root like every other
  `include`. It must sit under one of the config's `targets`.
- **The shell list** is every `kind: "page"` slug in
  `node_modules/design-baseline/docs/archetypes/MANIFEST.json`. The fallback is
  the MANIFEST next to the script. Set `"manifest": "<path>"` on the rule to
  override. A page passes when it imports
  `design-baseline/archetypes/<slug>` or `@/components/archetypes/<slug>`
  (sub-paths allowed). Any `{ PageFrame }` import in a page file is an error,
  even beside a shell import.
- **Server page + client screen** (Next.js App Router): a page with no direct
  shell import also passes when one of its relative imports (`./x-screen`,
  `../x`) is a module that itself imports exactly one `kind: "page"` or
  `kind: "phone-page"` shell. One level only, no recursion; an unresolved import,
  or a module with no or several shells, leaves the error. The check is a text
  match, so an import that is not the rendered component still counts.
- **`phoneSurface`** (optional) is a list of file globs, e.g.
  `["src/pages/Mobile*.tsx"]`, declaring the phone surface. Such a file must
  import exactly one `kind: "phone-page"` shell (slugs read from the same
  MANIFEST), no `kind: "page"` shell, and never `PhoneFrame` directly; each
  violation reports separately. Any other file importing a phone shell fails
  with "phone archetype on a work-surface page". While the MANIFEST ships no
  phone-page archetype every `phoneSurface` file fails with the no-fit message
  (skill `choosing-a-page-archetype`). Files matching `phoneSurface` are scanned
  even when `include` misses them; the waiver and `grandfathered` apply
  unchanged.
- **Off-app pages** (sign-in, not-authorized, 404) pass with `AuthCard` as their
  shell: an `{ AuthCard }` import from `design-baseline/layout` or
  `@/components/layout/AuthCard`, with no `AppShell` import in the same file.
  `PageFrame` beside it is still an error.
- **The waiver** is the comment `// archetype-gap: <ticket-slug>`, naming the
  design-baseline archetype-gap ticket the page waits on. An agent never adds it.
  The review gate always fails a page without its archetype shell; only the operator
  ships a waived page, by merging it by hand. A waiver with no slug,
  or a slug that is not kebab-case, is itself an error. The lint runs offline, so
  it cannot check that the ticket is open. The operator checks that at the manual merge.
- **`grandfathered`** is the shrink-only ratchet. A listed page is not flagged
  while it still violates. Once it renders a shell, or is renamed, deleted or
  falls out of the glob, its entry is an error until it is removed from the list.
  Nothing can stop a file being re-added, so review guards that.

The script ships in the package as of v0.15.0. Run it as
`node node_modules/design-baseline/scripts/lint-design.mjs`, or refresh a vendored
copy from that path.

**No fit.** An agent that finds no fitting archetype stops page work. It files an
archetype-gap ticket in design-baseline (dashboard `POST /api/ticket/create`,
`repoName: design-baseline`) that describes the page's shape, and blocks the page
ticket on it. That ticket starts a define/find-archetype session, which either
maps the shape to an existing archetype (find) or runs brainstorm, then promotion
(define). There is never a hand-rolled stopgap page in between, and an
agent never adds the `// archetype-gap:` waiver. The review gate always fails a page
without its shell; only the operator can ship a waived page, by merging it by hand. The skill
`choosing-a-page-archetype` covers both the choice and this path.

Add this line to the consumer's `CLAUDE.md`, verbatim:

> New page: pick a kind:page archetype (CHOOSING-A-SURFACE.md), scaffold with npx design-baseline new-page <archetype> <Name>; no fit means file an archetype-gap ticket in design-baseline, never PageFrame alone.

Then add a pointer to the fleet skill: "See skill `choosing-a-page-archetype`."

## Migrating a vendored consumer

The wiring above is the **greenfield** path. A project that already carries a
`cp -R` corpus — hk-crm, the first real consumer, has 155 files under
`src/components/{ui,layout,archetypes}`, a pre-#178 merged `tokens.css`, and
102 per-file vendor stamps (38 × `design-baseline@0.1.0`, 64 × `@0.10.0`) — does
not delete that corpus and re-point blindly. It **triages the fork first**, then
installs. The steps are ordered so the fork is visible *before* any file moves;
the whole path for hk-crm was dry-run proven at tag `v0.2.0` and re-validated at
`v0.2.1` (see the `## Outcome` sections of `package-ui-ownership-and-vendored-consumer-runbook`
and `package-tag-post-v0-2-0-sync`).

### Step 1 — Fork triage (normalise, then diff; before anything is deleted)

Per **C5** of the `consumer-migration` design section. For every file the project
carries that the installed package tag also ships, remove the noise that is not a
choice, then diff what remains. That is the **normalisation** pass:

1. strip the per-file **vendor stamp** header line (`design-baseline@…`),
2. **compare** the `"use client"` directive line — do not strip it away the
   `v0.2.0` runbook did. After ADR-0006 the package deliberately carries the
   directive on 34 of its 41 `ui/` leaves and intentionally leaves 7 server-safe
   (`accordion`, `calendar`, `cell-input`, `color-field`, `icon-avatar`,
   `progress`, `segmented-control`), so presence/absence encodes a real RSC-boundary
   choice. A file whose only difference after item 1/3 is the directive is
   boundary-divergent, not identical: keep the project copy until the boundary —
   not just the code — matches (see the closed-gap note in the Guard below).
3. rewrite `@/components/ui/…` and the relative siblings to one form so the
   import-graph difference does not read as a content difference.

What the normalisation reveals is the fork, and the fork decides the file's fate:

| Triage outcome (diff after normalisation) | Meaning | Action |
|---|---|---|
| identical | vendor drift only — the consumer carried stale copy | **delete** the project file; the alias array resolves the package's copy (C2) |
| differs, donor is ahead | consumer copy is behind a donor change | **take the package's file** — delete the project copy, same as identical |
| differs, consumer is ahead **and general** | a change worth promoting back | keep the project file (it shadows the package's via the project-first array) and `/promote-archetype` it; delete it only once the promotion lands in the donor and the consumer re-points at that new tag |
| differs, **locale** | not drift at all — the consumer's copy is its own localisation | **permanent consumer-owned file** — keep it, never un-fork it at file granularity (the packaged surface is English defaults, overridable per call site, with `BaselineLabelsProvider` — `design-baseline/lib/labels`, presets `labelsEn` / `labelsDe` — as the tier below per-call props: per-call prop → provider preset → English default) |

Measured against hk-crm at tag `v0.2.1` (the `v0.2.0` baseline is in the
`## Outcome` of `package-ui-ownership-and-vendored-consumer-runbook`; its 8 forked
files included `alert`/`badge`, which the status-token backport
`cb77b0e` then synced to the package, collapsing them into the identical set),
of the 36 `ui/` primitives the project and the package share, the normalisation
collapses **30 to identical** (they would otherwise read as divergent through
stamps and import forms) and **6 remain genuinely forked** — `button` (donor
ahead: dev-warning on icon buttons), `confirmation-dialog`, `error-boundary`
(consumer ahead, general: locale text + `console.error` vs the donor's
`utils/logger` — promote-or-keep), `file-field` (donor ahead: native
drag-and-drop + error/required via the `fieldFrame` seam), `form` (consumer
ahead: `required` aria/mark), and `state-view` (**locale** — hk's German
defaults). Beyond the 36 shared, the project keeps **13 consumer-only `ui/`
files** (`breadcrumb`, `labeled-control`, `native-field`, `results-count`,
`route-error`, `select-field`, `select-filter`, `table-row-actions`,
`textarea-field`, `view-toggle` + their 3 unit tests) that the package has none
of. The two-entry array (the project-first entry) is what makes all 13 and the 6
forks *shadow* the package instead of breaking — a single-entry re-point to
`node_modules/…` alone makes them unresolvable across every file that imports them.

**Record the kept-file count in the radar** (step 5): all 30 identicals are also
**directive-consistent** at `v0.2.1` (28 pairs both carry `"use client"`, 2 pairs —
`icon-avatar`, `segmented-control` — both carry none), so every deletion leaves the
RSC boundary unchanged and nothing has to stay as a boundary guard. The 6 forks
and the 13 consumer-only files all stay. So of hk-crm's 49 `ui/` files, **19 keep**
(6 + 13) and **30 delete**. The number of files kept **is** the visible guard that a
fork survived the swap — shadowing is invisible at the import site.

### Step 2 — Split the brand `tokens.css`

Move the donor-owned half of the project's `tokens.css` onto the layer import and
keep the brand half in the project's own file, exactly as wiring line 3 documents
(`@import "design-baseline/tokens.layer.css"` + the `@source` package scan). The
brand `:root`/`.dark` HSL values and the project's own `@theme` font stanza (e.g.
hk-crm's `next/font` binding) stay project-owned. A `cp -R` consumer's
merged `tokens.css` is the pre-#178 state this step splits.

### Closed-API removals per archetype version (read before step 3)

Step 3 is mechanical only for a consumer whose archetype call sites already match
the installed tag's closed API. A consumer that last synced before these closings,
or one that grew its own props on a locally evolved shell (the pre-donor
`brickshop-manager` lineage), gets type errors the moment the alias array resolves
the package. brickshop measured 48 of them at `v0.2.3`. The props below were
deleted or tightened by the MAJOR bumps that shipped in `v0.2.0`:

| Archetype (MANIFEST version) | Prop | Change | Call-site migration |
|---|---|---|---|
| **all `PageFrame`-derived shells** (v0.79.0, PLACEMENT.md 2.4) | page-header `actions`; `list-with-detail` `detailActions` (MANIFEST: list-with-detail 4.13, structure-builder 1.2, settings-table 3.10) | narrowed `ReactNode \| HeaderActions` → typed `HeaderActions` only; `LegacyHeaderActions` alias and the `isHeaderActions` export deleted | Move every node-form `actions` / `detailActions` to `{ primary, secondary, menu }`: one primary, at most two secondary, the rest — and any `destructive` — in `menu` (the cap and menu rule already applied; the node form now fails typecheck; v0.79.0 verified all three baseline consumers clean, so no shipped page needs this) |
| `settings-table` (MANIFEST 3.10, v0.79.0) | the free-form `bulkActions` node no longer joins the header `actions`; create stays a typed `primary` there | `onAddNew` (create) becomes the header `actions`' **typed `primary`** (a consumer `primary` demotes to `secondary` with it); the free-form `bulkActions` / `onBulkDelete` node moves to the band's right cluster (the frame's internal `trailing` slot, after the `count` caption) — a shell-composed slot, not in `PageShellFrameProps` | No shell-prop change — keep passing `onAddNew` / `addNewLabel` / `bulkActions` / `onBulkDelete`; only a consumer that passed rendered nodes as this shell's `actions` migrates to the typed form (row above); the bulk node's header→band move changes the settings-table pixel baselines |
| `settings-table` (MANIFEST 3.11, v0.82.0) | `useEditPaneNarrow`, `SETTINGS_TABLE_EDIT_PANE_MIN_WIDTH` | deleted; shell takes `editDialog` | Pass the edit dialog as `editDialog` (its `open` from the pane's selection) and delete the width hook / ref wrapper |
| `detail-overview` (3.0, #122) | `DetailOverviewShell header?: ReactNode` | deleted | Pass `title` / `subtitle` / `badges` / `actions` as data |
| `detail-overview` (3.0, #122) | `DetailOverviewShell stats?: ReactNode` | now `StatItem[]` | Pass `{ label, value, hint? }` items; the shell renders the tile row |
| `detail-overview` (3.0, #122) | `surface`, `rhythm`, `headerFill`, `className` | deleted | Drop them; set the header fill on `<AppShell headerFill=…>` |
| `analytics-dashboard` (3.0, #195) | `DashboardGrid columns` | deleted | Drop it; the ladder is fixed (1 / 2 at `sm` / 3 at `lg`) |
| `analytics-dashboard` (3.0, #195) | `StatTileRow columns` | deleted | Drop it; the cell count comes from the number of children (2–4) |
| `analytics-dashboard` (3.0, #195) | `DashboardWidget span` | now required | Pass `span` by the contract's Layer 6 keying rule (primary trend `3`, comparison/breakdown `2`, else `1`) |
| `detail-overview` | `KeyValueRow mono` | never a donor prop | Drop it; the value always renders tabular in the house sans |
| `list-with-detail` shell (v0.24.0) | back link reached only `detail-overview` / `form-page` | `ListWithDetailShell` takes `backHref` / `backLabel` (and `renderBackLink`) on the shell, same three props | Pass them when the list sits under a parent to show the back link; optional, additive (a shell without `backHref` renders no back link) |
| `grouped-list` / `feed-inbox` / `kanban-board` / `statement-with-filters` shells (v0.25.0) | back link reached only `list-with-detail` / `detail-overview` / `form-page` | the four shells (`GroupedListShell`, `FeedShell` + `FeedMasterDetailShell`, `BoardShell`, `StatementWithFiltersShell`) take `backHref` / `backLabel` (and `renderBackLink`), same three props | Pass them when the page sits under a parent to show the back link; optional, additive (a shell without `backHref` renders no back link). The top-level-route shells (`settings-table`, `matrix-grid`, `calendar`, `analytics-dashboard`, `structure-builder`) still omit the slot by design |
| `matrix-grid` shell (v0.29.1) | back link not reachable on a matrix page under a parent | `MatrixGridShell` takes `backHref` / `backLabel` (and `renderBackLink`), same three props | Pass them when the page sits under a parent; optional, additive (no `backHref` renders no back link) |
| `Button` (v0.6.5) | `className h-auto` / dense-row icon height overrides | new `size="inline"` and `size="icon-sm"` | Swap the override for the `size`; optional, additive |
| **figure surfaces** (v0.6.4, ADR-0009) | inline `Intl.NumberFormat` / `.toLocaleString(` / `.toFixed(...)%` | `formatFigure(value, kind, opts)` from `design-baseline/lib/format`; new `no-inline-number-format` lint warning | Route figures through `formatFigure` with an explicit `kind` (required); optional, additive |
| **all full-frame shells** (v0.6.3) | filter-sheet slots reached only `statement-with-filters` | every shell takes `PageShellFrameProps` (`filterCount`, `filterSummary`, `onResetFilters`, `filterLabels`) | Pass the slots to get the mobile filter sheet; optional, additive |
| `WizardShell` / `WizardStepper` / `FeedItem` / `CrudDialogBody` (v0.6.2) | hardcoded English "Back", "Importing…", step states, "Unread", "Loading…" | `backLabel`, `busyLabel`, `stepStateLabels` / `stateLabels`, `unreadLabel`, `loadingLabel` | Pass localized strings; defaults unchanged |
| `list-with-detail` / `kanban-board` shells (v0.6.1) | `viewOptions` / `count` silently dropped | forwarded to the `PageFrame` View menu | Pass them if you want the menu; optional |
| `PageFrame` toolbar (v0.6.0, PLACEMENT.md 2.1) | toolbar filters stay inline below `md` | collapse into a bottom filter Sheet; new `viewSwitch`, `filterCount`, `filterSummary`, `onResetFilters`, `filterLabels` | Re-check mobile toolbars; move a view switch into `viewSwitch`; pass the filter slots |
| `Input` / `NativeField` (v0.5.1) | `h-*` className overrides | `size` `sm` / `default` / `lg` | Drop the override and pass `size`; optional, additive |
| **all controls** (v0.5.0, STYLE.md "Control heights") | `Button`/`SelectTrigger`/`Input`/`SearchInput`/`TabsList` default `h-10`; `Button sm` `h-9`; `lg` fields `h-12`; `SegmentedControl` unsized `text-xs` pills | one ladder: `sm` `h-8` · `default` `h-9` · `lg` `h-11`; `SegmentedControl` takes `size` (default `h-9`, `text-sm` pills) | Delete every `className` height override on a control (`h-7`, `h-9`) and pick the `size` step instead — on v0.6.5+ a `Button` `className h-auto` (content-sized link / multi-line button) becomes `size="inline"` and a dense-row icon override becomes `size="icon-sm"` (see the v0.6.5 row; before v0.6.5 keep the override); re-check touch screens that relied on `h-10`/`h-12` and pass `lg` |
| **toolbar fields** (v0.5.0, STYLE.md "Toolbar field labels") | loose `Label:` captions or stacked labels in a `PageFrame` toolbar | `SelectField` / `NativeField` join their label to the box inside the band automatically; `SelectTrigger label` / `SegmentedControl label` for bare controls | Replace hand-rolled toolbar captions with `label` on the control (or a `SelectField`/`NativeField`); drop `aria-label` the label now supplies |
| **all figure surfaces** (v0.4.0, ADR-0009) | IBM Plex faces; `font-mono` + medium/semibold on figure values | Inter; figures `tabular-nums`, regular weight | Load Inter instead of IBM Plex (`next/font/google` `Inter` with `variable: "--font-inter"`, or the Google Fonts `<link>`) — fine for a runtime app, but a project running `design-baseline-playwright` screenshot baselines must self-host the pinned v20 latin woff2 (`@font-face` / `next/font/local`) and not load Inter from Google at all: Google intermittently serves a different build that breaks pixel baselines (CI run 41873948155; see the Gate 3 self-host step); re-point an uncommented FONT BINDING to `var(--font-inter)`; delete hand-written `font-mono` on figure / ID cells |
| `list-with-detail` / `grouped-list` (v0.4.0, ADR-0009) | `TableColumn identifierMono` | deleted | Drop it; identifiers render in the house sans |
| **all page shells** (v0.3.0, ADR-0008) | `kicker`, `headerActions`, untitled/unframed branches | deleted; `title` required | Pass `title` once to the shell and delete any `PageHeader` beside it. Page verbs (create, export, print) → `actions`; scoping controls → `toolbar`; result count → `count`; display toggles → `viewOptions` (`DropdownMenuCheckboxItem`s) |
| **all page shells** (v0.3.0) | `subtitle` / `icon` accepted but never rendered | `subtitle` + `badges` now render; `icon` only on detail-overview / form-page | Keep `subtitle`; drop `icon` elsewhere |
| `AppShell` (v0.3.0) | `headerFill`; `HeaderFillContext`, `useHeaderFill`, `headerFillClasses`, `SurfaceHeader`, `SurfaceHeaderSlot` | deleted | Drop the prop/imports — there is no header fill; the `PageHeader` title is the focal point |
| `statement-with-filters` (2.0) | `actions` = the selector toolbar | `actions` = document verbs only | Selectors → `toolbar`; decimals/KPI/show-zero → `viewOptions`; Export/PDF → `actions` |
| `matrix-grid` (3.0) | `title` optional | required | Nested inside another `PageFrame` it gets the nested heading automatically |
| `analytics-dashboard` (4.0) | grid + widgets as siblings of the shell on a mat | inside the shell | Render `StatTileRow` + `DashboardGrid` as `DashboardShell` children; delete the mat div |
| `calendar` (3.0) | `title` = period label; nav in `headerActions` | `title` = page name | ‹ / Today / › and the period label → `toolbar`; "+ Event" → `actions` |
| `feed-inbox` (3.0) | `filters` | renamed `toolbar` | Primary action → `actions` only (no toolbar second home) |
| `list-with-detail` (4.0) | `ListWithDetailToolbar pageActions`, `resultCount`, `resultCountLabel`; `ListChromeContext`; root `ref`; `TableColumn hideBelowMd`, `hideBelowMdClass` | deleted | Create action → shell `actions`; count → shell `count="{n} results"`; embedding → `ListWithDetailBody`; `hideBelow: "md"` / `hideBelowClass` |
| `settings-table` (3.0) | toolbar "Add" button; `SettingsRowAction` | `onAddNew` renders in the header actions; alias deleted | Keep `onAddNew`; use `RowAction<Row>` |
| `detail-overview` (4.0) | `DetailOverviewHeader`; Mode A/B union | deleted; `title` required | Pass `title` / `subtitle` / `badges` / `actions` / `icon` / `backHref` to the shell; the nested (Mode B) heading is automatic under a parent `PageFrame` |
| `form-page` (3.0) | `FormPageHeader`; classic (unframed) layout; Card-wrapped body | deleted; always framed | `<FormPageShell title subtitle backHref …>`; commit actions stay in `FormPageActions` |
| `tabbed-settings` (3.0) | `SettingsPageHeader`; `children` `<Tabs>` tree; `icon`, `actions`, `breadcrumbs`, `className`; title-less D2 mode | deleted | `tabs: SettingsTab[]` (+ `defaultTab` / `tab` / `onTabChange`, `belowTabs`); breadcrumbs → `subtitle`; D2 → use `SettingsTableShell` directly |
| `import-wizard` / `report` (3.0) | `kicker`; optional `title` | deleted; required | Fold the kicker into `title` or `subtitle` |
| `statement-with-filters` (MANIFEST 2.8, v0.118.0) | `StatementRow.indent` | deprecated, ignored (rows are one line; hierarchy is `tier`) | Replace `indent` with `tier` (`group` / `subgroup` / `leaf`) per the contract's tier keying rule; mark the bottom-line `StatementTotalRow` `tier="grand-total"`; move codes from the label into `code` |
| `statement-with-filters` (MANIFEST 2.9, v0.119.0) | `StatementRow` `disclosure`, `trailing`, `kind` | added (optional) | Move a chevron button out of `label` into `disclosure`, badges / dots / links / icons into `trailing`, and adjustment / KPI row styling into `kind` |
| `statement-with-filters` (MANIFEST 2.10, v0.120.0) | `StatementTable` `highlightColumns`, `highlightLabel` | added (optional) | Replace per-cell `className` tints of non-base-period months with `highlightColumns` (indices into `columns`) and pass the legend wording as `highlightLabel` |
| `statement-with-filters` (MANIFEST 2.11, v0.121.0) | `statementGridClass` (shared) | changed: returns the subgrid row class | Only a direct caller outside `StatementTable` is affected: pass `template={statementTemplateClass(count)}` to the enclosing `FigureTable` |
| `statement-with-filters` (MANIFEST 2.12, v0.122.0) | `StatementTable` 14 figure columns | added | None — a 14-column statement (13 rolling months plus a total) renders instead of throwing |
| `statement-with-filters` (MANIFEST 2.13, v0.123.0) | `StatementTotalRow` `trailing` | added (optional) | Pass total-row markers (e.g. the adjusted-figure dot) as `trailing` instead of inside `label` |
| `crud-dialog` (MANIFEST 3.13, v0.131.0) | `CRUD_ERRORS`, `useCrudErrors` | deleted | Read `crudLoadError` / `crudCreateError` / `crudUpdateError` / `crudDeleteError` from `useLabels()` |
| `crud-dialog` (MANIFEST 3.13, v0.131.0) | `DEFAULT_CRUD_DIALOG_LABELS` | deleted | Drop it: the controller already takes its defaults from the label preset; read single labels from `useLabels()` |
| `statement-with-filters` (MANIFEST 2.15, v0.131.0) | `StatementRow` `indent` | deleted (ignored since v0.118.0) | Drop it; hierarchy is `tier` |
| `matrix-grid` (MANIFEST 4.2, v0.131.0) | `MatrixGridShell` `getRowId` | deleted | Drop it; every row already carries `id`. Map another identifier to `id` when building `rows` |
| `raw-textarea` (MANIFEST 1.4, v0.131.0) | `TextareaField` `helperText` | deleted | Rename to `hint` |
| `BottomNav` (v0.131.0) | `BottomNavItem` `end` | deleted | Rename to `exact`. Check nav arrays that are not typed as `BottomNavItem[]` too: there a leftover `end` is ignored without a type error |
| `PageFrame` (v0.131.0) | `MAX_INLINE_FIELDS`, `PAGE_SHELL_FRAME_KEYS` exports | no longer exported | None needed; both are internal to the frame |
| `SurfaceFrame` (v0.131.0; internal, not in the `layout` barrel) | `overflow`, `ref` | deleted | For a wide table put an inner `overflow-x-auto` scroller around it, as `matrix-grid` does; the frame always clips. Put a `ref` on your own element inside the frame |
| `transaction-document`, `list-with-detail` (v0.131.0; internal, not in a barrel) | `LABEL_MIN` (`ledger.ts`), `TableBulk` (`TableBody.tsx`) exports | no longer exported | None needed; both are internal to their module |

A consumer carrying any of these should **converge each archetype first**: move its
call sites to the closed API against its own vendored copy, one archetype per
commit, until it type-checks. Then run step 3. A prop the consumer needs that the
closed API refuses is a fork (step 1's keep-or-promote decision), not something to
cast away. Extend this table whenever a MAJOR MANIFEST bump removes or tightens
a prop.

### Step 3 — Install, wire, delete

1. Add the dependency pin with wiring line 1's `npm install` command (not a bare
   `package.json` edit) and the `paths` entries (wiring line 2), and `transpilePackages` (wiring line 4) for Next consumers.
2. **Delete only the project files step 1 ruled as delete-or-take-the-package's**,
   in the same commit as the wiring, so the alias array alone resolves the
   package's copy of them. At `v0.2.1` that is the full 30-identical set — none
   are boundary-divergent, so there is nothing held back as a guard. Everything
   else — the 6 forks, the 13 consumer-only `ui/` files, and a file step 1 left
   boundary-divergent — **stays** as a project file shadowing the package, as
   does all of `layout/` and `archetypes/`. A wholesale `rm -rf
   src/components/ui/` is what the old single-entry instruction did; it is the
   anti-pattern this runbook replaces.
3. Build and type-check before touching any stamp.

### Step 4 — Drop the per-file vendor stamps, in the same commit as step 3's deletions

The stamps exist to mark which vendored copy a file was copied from, so the project
can tell drift from drift. Once the package is the source of truth and the alias
array resolves it, the stamps are dead weight *and* lie (they still say
`@0.1.0`/`@0.10.0` while the project runs `@v0.2.1`). Remove them from every file
step 1 triaged, in the same commit as the deletions, so a later `git blame`/diff
shows the swap and the stamp-removal as one change. The stamps on the kept forks
remain until each one resolves (step 1's promote-or-keep decision).

### Step 5 — Nothing to record (the tag and the kept count are derived)

There is no donor edit in this step. The dashboard's `/promotion-radar` route derives
each registered consumer's installed `design-baseline#<tag>` from its truth-ref
`package.json`, and its **kept-file count** (C6) — the project-owned files left under
`components/ui/` + `components/layout/` that shadow the package's copies — by counting
them on the same ref, at request time. A consumer PR cannot edit this repo, which is why
a hand-recorded pin or count went stale by construction. The tag is still the single
stamp that replaces 102 per-file ones; the kept-file count is the visible guard that the
fork survived the swap. A consumer whose pinned tag's date is more than 14 days older than the newest donor tag's date (dates from `git tag --format='%(creatordate:short)'`) — or
whose kept count grew since last recorded — is a `sync` row; the dashboard flags it, nobody files it. Do not
file a follow-up to "record the new tag" or the new count here; the `projects` strings in
`docs/promotion-radar.json` are a dated snapshot, not a field to keep current.

### Step 6 — Retire the doc corpus the swap left without a reader

Steps 1–5 swapped the *component* copies for the package. The vendored consumer
carries a second, doc-shaped corpus — the methodology docs, `SURFACES.md`, the
archetype pair forks and their `MANIFEST.json`, the chrome JSON, and the
`design:`/`patterns:` `## Doc Paths` keys — and that retirement is the sixth
step of this runbook, not a separate document: a consumer that runs steps 1–5 and
then hunts for a second document is how a half-migration happens. It is the same
three-way ownership split `ui/` got in step 1 (C2) — package-owned, dead,
project-owned-kept — not a flat delete list, because "no reader left" is false
for a third of the artifacts. Two caveats before the table. The `node_modules/…`
rows are a true instruction only against a tag that ships those docs
(`package-ships-methodology-docs-single-version-source`) — the package does not
ship `docs/ADOPTION.md` or `docs/ADOPTION-QUALITY.md`, which is what their rows
say. The retired copy-distribution command that could once re-vendor a doc
this step 6 deletes ships no such writer any more, so the re-vendor vector is
gone; the order stays reader, then file, then writer.

| Artifact | Owner after the swap | Action |
|---|---|---|
| `docs/CHOOSING-A-SURFACE.md`, `docs/PLACEMENT.md`, `docs/STACK.md`, `docs/DETAIL-PAGE-TEARDOWN-PLAYBOOK.md` | package | Delete the copy; read `node_modules/design-baseline/docs/<name>` |
| `docs/ADOPTION.md` **with** `version:` frontmatter | — | Delete. The contract it carries is `donor-docs`' rewrite, and "adopted" is a version in `package.json` |
| `docs/ADOPTION.md` **without** `version:` | project | Keep — it is the project's own adoption record at a donor path (`hk-crm`) |
| `docs/ADOPTION-QUALITY.md`, `docs/ADOPTION-STATUS.md` | — | Delete. The nine-gate checklist has no meaning without the command that wrote it |
| `docs/FLEET-AUDIT.md` in a consumer | — | Delete. Donor-internal; the copy in `hk-crm` was never vendored into consumers |
| `docs/SURFACES.md` | project | Keep. Its reader is review, not adoption |
| `_adherence.json`, `scripts/lint-design.mjs`, the `lint:design` script | project | Keep, retargeted. This phase's title says so |
| `docs/design-baseline-chrome.json` | — | Delete. `drop-drift-machinery` removed its last reader (E2) |
| `docs/archetypes/<slug>.md` forks | package | Delete the fork; the successor is the installed contract at `node_modules/design-baseline/docs/archetypes/<slug>.md` — the closed API's props are the contract (the binding is the shipped typed export, not a doc) |
| `docs/archetypes/MANIFEST.json` | project, shrunk | Drop every entry carrying a `version:` (baseline adoptions). Keep versionless local entries. Delete the file only if none remain (F4) |
| Per-file `design-baseline@<ver>` vendor stamps | — | Delete — already runbook step 4; the installed tag is the stamp |
| `## Doc Paths` `design:` key | — | Remove |
| `## Doc Paths` `patterns:` key | conditional | Remove iff `docs/archetypes/` is now gone; keep if F4 left local rows |

**`brickshop-manager` exception (F9).** Its `docs/archetypes/` corpus predates
the donor (its own ADR-0030, April 2026): the `.md` corpus is **archived** to
`docs/archive/archetypes-2026/` on its migration, not deleted — but its
`MANIFEST.json` stays **live** at `docs/archetypes/MANIFEST.json` carrying its
six versionless local rows (`detail-view`, `settings-form`, `domain-hub`,
`lookup`, `feed`, `item-selector`), the only live input the
promotion-candidate axis in the dashboard reads from the consumer side. The
archive bullet is about prose; archiving the axis input alongside it would
silently do what the F4 shrink rule exists to prevent.

Applying the table to the four measured consumers: `hk-crm` / `controlling-app`
/ `mistra` carry no versionless local entries, so their `MANIFEST.json` shrinks
to empty and is **deleted**; `brickshop-manager`'s shrinks to its six local
rows and is **kept**, together with its `patterns:` key.

### Closed gap: the `"use client"` directive (ADR-0006)

The hazard this section used to document is closed. At `v0.2.0` the package's
`ui/` leaves shipped **without** the `"use client"` directive the consumer's
vendored copies carry (48 of the package's 49 `ui/` leaves lacked it; hk-crm's
copies carried it). The donor's own gallery is client-rooted (`createRoot` +
`HashRouter` + `next-themes`' `ThemeProvider`), so it never exercises a `ui/`
leaf's server boundary — the gap was invisible there and only surfaced in a real
Next SSR consumer: let the alias resolve the directive-less package copy of a
directive-carrying leaf and the file's RSC boundary flips, crashing with
`f.createContext is not a function`. The donor-side fix landed as
`package-ui-leaves-use-client-directive-gap` (PR #234, **ADR-0006**): 97
consumer-measured `ui/` leaves now carry the directive — 34 of the 41
implementation leaves — guarded as `verify-exports` **invariant 7** so the donor
can never quietly regress to the directive-less surface again. The 7 leaves that
still carry none are the donor's deliberate server-safe set
(`accordion`, `calendar`, `cell-input`, `color-field`, `icon-avatar`,
`progress`, `segmented-control`). The v0.2.1 re-validation (the step-1 measurement
above, recorded in the radar sync row below and the `## Outcome` of
`package-tag-post-v0-2-0-sync`) deletes every identical `ui/` file — all 30
directive-consistent — and both gates pass, proving the gap is gone on the
consumer side too. A consumer at `v0.2.0` (or earlier) still must keep every
directive-carrying `ui/` leaf as a project file.

## Measured caveats (context, not a 5th wiring line)

- **The layout barrel drags two framework extras into the import graph.**
  `design-baseline/layout` (re-exported by every archetype `index.ts` for
  `StatTileRow` / `ProgressTracker` / etc.) carries `BottomNav`
  (`react-router-dom`) and `ThemeToggle` / `sonner` (`next-themes`). A consumer
  that type-checks the package source therefore needs those resolvable:
  `next-themes` ships in the package's real `dependencies` and installs
  automatically; `react-router-dom` is a **donor-dev** dependency and must be
  added by the consumer (Vite/webpack) or by Next's own router. This is why the
  throwaway proof installed `react-router-dom` — the wiring line is unchanged.
- **`<AppShell>` scrolls the window (v0.2.19).** The document grows with the
  page, so full-page screenshots and back/forward scroll restoration work. The
  header slot is sticky and the desktop sidebar is fixed; `<main>` has no
  overflow of its own. Wide content therefore needs its own `overflow-x-auto`
  box. Every donor shell carries one; a bare wide table scrolls the page
  sideways. Consumers that already scroll the window (`min-h-screen`) see no
  change. `AppShell` publishes the header slot's height as `--db-sticky-top`
  (v0.2.20); a page-level sticky element uses it as its top offset, so it pins
  just below the header (the detail-overview rail does).
- **`<AppShell>` mounts its own Sonner toaster.** A consumer that already mounts
  one at its root layout (so routes outside the shell get toasts too) passes
  `<AppShell toaster={false}>`; otherwise each toast renders twice.
- **Chart colours: write the role names literally.** A chart library reads
  `var(--color-chart-1)` … `var(--color-chart-6)` (ADR-0007 §8), spelled out
  in source, e.g. `stroke="var(--color-chart-2)"`. Before v0.2.15 the layer's
  `@theme` emitted only the variables Tailwind found verbatim, so a templated
  `` `var(--color-chart-${n})` `` silently dropped chart-2 … chart-6 from the
  build. From v0.2.15 on (`@theme inline static`) every `--color-*` role is
  emitted at `:root`, so the `var()` form resolves either way. A templated
  *utility class* (`` `bg-chart-${n}` ``) still never compiles, so spell out
  class names.
- **`process.env.NODE_ENV` in `ui/button.tsx` needs `@types/node`** for a
  consumer that type-checks the package source (donor-dev-only, not bundled).

## Proof matrix (throwaway consumer, tag v0.2.0)

A consumer importing `DetailOverviewShell` (rail layout, stats, sections), with
its `tokens.css` varying only the two CSS lines above. CSS presence in `dist`:

| `tokens.css` | rail (imported `DetailOverviewShell`) | `min-w-[640px]` (non-imported package) | `bg-success/10` (layer `@theme`) |
|---|:--:|:--:|:--:|
| bare `@import "tailwindcss"` only | ✗ | ✗ | ✗ |
| layer `@import` only (no `@source`) | ✗ | ✗ | ✗ |
| `@source` only (no layer) | ✓ | ✓ | ✗ |
| **layer `@import` + `@source` (the wiring)** | ✓ | ✓ | ✓ |

- **Removing `@source` drops every package class** — including the imported
  shell — confirming `@source` reaches the package, not just that the import
  resolved.
- **Removing the layer `@import` drops the token-derived classes** — confirming
  the two lines are independently load-bearing.

*Run detail: this proof is a throwaway install (a second buildable app in a repo
whose premise is "not a buildable app" is the wrong permanent cost). The
repeatable check that stays behind is `scripts/verify-exports.mjs`.*

## `vite dev` proof (throwaway Vite 8 consumer, branch head)

The matrix above exercised `vite build`. The two dev-server hazards in
*Vite consumers — dev server* were proven by a throwaway Vite 8 +
`@tailwindcss/vite` consumer importing the `detail-overview` archetype through
the *Vite consumers* wiring (helper export + `optimizeDeps` pair + `dedupe`),
rendered under a real `vite dev` server with headless chromium, in two phases
on a fresh install each:

| Phase | `ui/badge.tsx` | Result |
|---|:--:|---|
| A — project shadow present | kept | page renders; the **project** copy wins (project-first resolution) |
| B — identical `ui/` file **deleted** | deleted | page still renders; the **package** copy wins, no `jsx-runtime` / `UNLOADABLE_DEPENDENCY` error |

- **Phase A proves the project-first array at runtime.** The leaf resolved to
  the app's own `src/components/ui/badge.tsx` (project entry of the two-entry
  tsconfig array *and* the `designBaselineUi` plugin's first try), so the
  negative-lookahead alias handing `@/components/ui/*` to the plugin — not to
  `./src/` — is what lets a kept fork shadow the package.
- **Phase B proves the deleted-file case.** With the app's `ui/badge.tsx`
  removed, `@/components/ui/badge` resolves to the package's copy and the page
  renders — the exact acceptance case (a Vite consumer deleting an identical
  `ui/` file still gets a working page). A plain `@/ → ./src/` alias would have
  turned this into a hard `UNLOADABLE_DEPENDENCY`.
- **No `jsx-runtime` page error in either phase** — the `optimizeDeps` exclude
  stops the package inlining a second `ui/` copy (duplicate React contexts) and
  the include keeps its CJS `react/jsx-runtime` import from being served raw.
  (The third piece, `dedupe: ["react", "react-dom"]`, fixes a third failure
  mode the matrix does not assert: without it this same consumer dies on
  "Invalid hook call … more than one copy of React" — the excluded package's
  source-served `react` standing beside the app's pre-bundled instance. It was
  measured the same way: remove it, watch the hook call break, put it back.)

*Run detail: same throwaway premise as the matrix above — a consumer in a
gitignored `tasks/` dir, wired exactly from the *Vite consumers* section. The
package was installed as an `npm pack` tarball of this branch, extracted as a
**real directory** into `node_modules/design-baseline` (not a `file:` symlink:
a symlinked install resolves the package's `react` from the donor's own
workspace `node_modules`, a second React copy of its own). Rendered through
headless chromium (the page *console* and the dev-server log are both asserted
clean of the two error signatures, not just the rendered markup). The
repeatable check that stays behind is the same `scripts/verify-exports.mjs`,
which now also pins the helper's `./vite/` subpath in `exports` and the
`src/vite` scope in `files` (invariant 9).*
