---
ticket: phone-surface-archetype-family
---

# Phone surface archetype family — design spec

Roadmap: [phone-surface-archetype-family](/docs/backlog/phone-surface-archetype-family.md) · opened 2026-12-10 · decisions delegated by the operator (every open fork takes the recommended option; alternatives are recorded under each decision).

## Goal

Every design-baseline consumer gets a deliberate phone surface: its own route group, its own shell, a short task list, built from a new phone archetype family. Desktop and tablet "work surface" pages owe the phone only a readable minimum. Today design-baseline ships only `kind: "page"` archetypes, and every phone check (`check:viewports`, `check:app-header-phone`, `src/testing/invariants.mjs`) applies to every page, so each consumer pays a phone tax per desktop page or hand-patches its phone pages.

Stories this spec serves:

- [phone-route-renders-one-phone-archetype](/docs/stories/phone-route-renders-one-phone-archetype.md)
- [work-surface-readable-minimum-on-phone](/docs/stories/work-surface-readable-minimum-on-phone.md)
- [phone-surface-lint-one-shell](/docs/stories/phone-surface-lint-one-shell.md)
- [controlling-reporting-on-phone](/docs/stories/controlling-reporting-on-phone.md)

## Settled by the operator (2026-12-10)

- Two surfaces. A **work surface** is a desktop/tablet page built from a `kind: "page"` archetype inside `AppShell`. A **phone surface** is a page in a consumer's phone route group, built from one phone archetype inside `PhoneShell`.
- A tablet device (about 1180px wide, touch tap targets kept) joins `desk27` and `laptop14` for work-surface routes.
- At phone width a work-surface route is checked for a readable minimum only. A phone-surface route is checked strictly, at phone only.
- controlling-app's phone surface is read-only reporting/BI. Plan comments come later.
- Decompose for parallelism: PhoneShell, device policy and lint are independent tickets; each phone archetype is its own ticket that depends only on PhoneShell.

## Architecture

### Two layers, mirroring AppShell / PageFrame

| Work surface (today) | Phone surface (new) | Owner |
| --- | --- | --- |
| `AppShell` — route-group layout: sidebar, header, page inset | `PhoneShell` — route-group layout: single column, `BottomNav`, safe-area insets, no sidebar | consumer's route-group layout file |
| `PageFrame` — per-page frame the shells render through | `PhoneFrame` — per-page frame: header with back control and title, body, sticky bottom action-bar slot | rendered only by phone archetypes, never imported by a page |
| `kind: "page"` archetypes | `kind: "phone-page"` archetypes | page file imports exactly one |

`PhoneShell` and `PhoneFrame` live in `src/components/layout/` and export from `design-baseline/layout`. `PhoneShell` reuses the shipped `BottomNav` (it does not fork it). `PhoneShell`'s root carries the DOM marker `data-slot="phone-shell"`. That marker is how the testing side tells a phone-surface route from a work-surface route at runtime (see Device policy).

The sticky action bar sits above `BottomNav` and inside `env(safe-area-inset-bottom)`. One primary action, at most one secondary. It is a `PhoneFrame` slot, so no consumer hand-builds one (the behandlungskompass `decision-form.tsx:11` bar is the case it retires).

A full-viewport archetype (the decision queue) renders `PhoneFrame` in a mode that owns the viewport (no page-level scroll). That mode is a closed prop of `PhoneFrame`, chosen by the archetype, never by the page.

*Alternatives considered:* one combined `PhoneShell` that is both layout and per-page frame. Rejected: the back control, title and action bar are per page, while `BottomNav` and the insets are per route group; merging them makes every page re-mount the nav. Making phone archetypes render through `PageFrame` with a phone mode was also rejected: `PageFrame` assumes `AppShell`'s inset owner and breadcrumb row (ADR-0008), which a phone surface does not have.

### The `phone-page` kind

`docs/archetypes/MANIFEST.json` gains a fourth kind, `"phone-page"`, next to `page`, `component` and `dialog`. A phone archetype's MANIFEST entry has the same fields as a page archetype (`spec`, `primitives_dir`, `example`, `promoted_from`, `version`). Its slug starts with `phone-`.

Places that read `kind === "page"` and must learn the new kind:

- `scripts/check-viewports.mjs:20` — iterates page archetypes; gains a second loop over `phone-page` entries at the `phone` device only, strict.
- `scripts/lint-design.mjs:401` (`loadPageShells`) — gains `loadPhoneShells`.
- `gallery/registry.ts` — renders each phone demo inside `PhoneShell` at phone width.
- `docs/RULES.md` hard rule 12 — amended: a work-surface page renders exactly one `kind: "page"` shell; a phone-surface page renders exactly one `kind: "phone-page"` shell.
- `docs/TAXONOMY.md` and `docs/CHOOSING-A-SURFACE.md`, plus the `choosing-a-page-archetype` skill's archetype list (in the dashboard repo): name the phone family and the work/phone split.

The PhoneShell ticket owns the kind seam (MANIFEST kind accepted, gallery rendering, the `check-viewports.mjs` phone-page loop, the RULES rule 12 amendment, and ADR-0019 recording the two-surface model). Each archetype ticket then only adds its entry, and depends on nothing else.

### The family

One archetype per shape. The Rule of 2 (`docs/RULES.md`) is counted over pages across consumers, including the phone surfaces the operator decided on 2026-12-10 (controlling-app phase D).

| Archetype | Shape | Evidence | Rule of 2 |
| --- | --- | --- | --- |
| `phone-launcher` | header slot actions above a 2-column grid of large tiles (icon, title, description); each tile navigates or opens a sheet | brickshop `/mobile` (`MobileDashboard`); behandlungskompass `/portal` home (task cards); controlling-app phase-D home | met |
| `phone-lookup-list` | pinned search (optional type filter), stack of tappable multi-field card rows, remote-query states (idle, loading, no-match), optional fallback panel | brickshop `/mobile/items`, `/mobile/lots/find`, `/box-finder`; behandlungskompass `/portal/person-waehlen` | met |
| `phone-detail-stack` | read-only stack of cards (title, label/value facts, status badge), optional action bar | brickshop `/mobile/items/:id`, `/mobile/lots/:lotId`, `/mobile/storage/:boxCode`; behandlungskompass `/portal/plan`, `/portal/plan/[strecke]/[step]` | met |
| `phone-task-form` | single-column form with the primary action pinned in the action bar; submit, pending, error | brickshop `/mobile/lots/new`, `/mobile/lots/photos`, `/box-checker`; behandlungskompass `/portal/entscheidung/[strecke]` | met |
| `phone-kpi-summary` | KPI tiles, a chart card, tap a tile to drill into it | controlling-app phase-D home (operator decision); brickshop `/mobile` stat tiles | met (one live, one decided) |
| `phone-thread` | chronological messages, newest at the bottom, composer pinned in the action bar | behandlungskompass `/portal/nachrichten`; controlling-app plan comments (decided, later) | met (one live, one decided) |
| `phone-decision-queue` | one card fills the viewport, consumer-defined decisions by swipe and by tap, progress count, undo, empty state | brickshop `/mobile/sourcing/triage` (`TriageQueueView`, `MobileTriageLayout`) | single consumer — kept under the baseline-first rule: the brickshop pilot (phase B) is blocked on it, and the consumer must not hand-roll it |
| `phone-document-view` | document list, a document opened as an inline PDF view, share/download action | behandlungskompass `/portal/dokumente`; controlling-app report PDFs (decided, phase D) | met (one live, one decided) |

`phone-lookup-list` is a new phone archetype, not a `list-with-detail` variant. *Alternative:* the variant that `archetype-gap-phone-search-lookup-list` proposed. Rejected because phone archetypes render through `PhoneFrame`, not `PageFrame`, and the phone shape is a remote query by typing, not a filter over loaded rows.

The superseded gap tickets `archetype-gap-launcher-tile-grid`, `archetype-gap-phone-search-lookup-list` and `archetype-gap-swipe-triage-queue` are discarded separately (dashboard discard action). Their shape detail carries into the matching archetype tickets.

*Alternative for the three rows with one live consumer:* defer them to an open phase until phase D ships. Rejected: the operator named them in the roadmap's family list, and building controlling-app's phase D without them would mean a hand-rolled stopgap, which the baseline-first rule forbids.

Every phone archetype contract (`docs/archetypes/<slug>.md`) is role-only (rules 2–3 of `docs/RULES.md`). Every demo (`src/examples/<slug>-demo.tsx`) shows every documented state (living-demos convention), and every tap target is at least 44px.

### Device policy

`src/testing/devices.mjs` gains `tablet`: 1180×820 at a device scale factor of 2, `hasTouch: true`, `isMobile: false`. `devices` and `playwrightProjects` become `desk27`, `laptop14`, `tablet`, `phone`. Consumers pick up a tablet Playwright project on their next bump and record tablet baselines once.

`checkPageInvariants` stops keying its phone checks on `device.isMobile` alone and reads two facts:

- **Touch** (`device.hasTouch`): the `tapTargets` check runs on tablet and phone.
- **Surface**: a phone-surface route is one whose DOM contains `[data-slot="phone-shell"]`. No consumer declaration is needed at runtime.

| Check at phone width | Work surface (readable minimum) | Phone surface (strict) |
| --- | --- | --- |
| page horizontal overflow | fails | fails |
| `phoneNav` (navigation reachable) | fails | fails |
| `tapTargets` | not checked | fails |
| `phoneToolbar`, `scrollCue`, phone filter sheet | not checked | fails where the archetype renders a toolbar |
| action bar inside the safe area, above `BottomNav` | — | fails |

On tablet a work-surface route gets the desktop set plus `tapTargets`. A phone-surface route is not run at desk27, laptop14 or tablet.

`docs/STYLE.md` "The device triad" becomes "The devices", and documents the split. The donor's `check:viewports` adds `tablet` to its page loop. `check:app-header-phone` is unchanged: it guards the AppHeader at phone width, which the readable minimum still needs.

*Alternative:* consumers declare phone routes in a config file read by the tests. Rejected: it duplicates the lint declaration, and it drifts from what the route actually renders. The `PhoneShell` marker is the truth.

### Lint

`scripts/lint-design.mjs` gains phone-surface awareness inside the existing `pageShell` rule, not as a new rule type:

- The consumer's rule config gets one new key, `phoneSurface: [<file globs>]`, for example `["src/pages/Mobile*.tsx", "src/pages/Box*.tsx"]` in brickshop-manager or `["src/app/(portal)/portal/**/page.tsx"]` in behandlungskompass. This is the only declaration a consumer writes.
- A file matching `phoneSurface` must import exactly one `kind: "phone-page"` shell and no `kind: "page"` shell, and never `PhoneFrame` directly.
- A file outside `phoneSurface` that imports a phone shell fails ("phone archetype on a work-surface page").
- The existing `// archetype-gap: <slug>` waiver and the shrink-only `grandfathered` list apply unchanged.
- `loadPhoneShells` reads the `phone-page` slugs from the installed MANIFEST. An empty list (before any phone archetype ships) makes every `phoneSurface` file fail with the no-fit message. The lint ticket therefore does not depend on any archetype ticket; its tests use a fixture MANIFEST.

`docs/PACKAGE.md` "The page-shape rule" documents `phoneSurface`.

### Versions and parallel branches

Every archetype ticket adds a MANIFEST entry and bumps the package minor version (`verify:package-version` runs in `pretest`). Parallel branches collide on the version line. The rule: the branch takes the next free minor at rebase time, and `/fleet-ship`'s rebase resolves the conflict. No ticket reserves a version number in advance.

### Error handling and states

- Each phone archetype renders loading, empty and error through the shared state view (as the page archetypes do), never a full-page spinner.
- Async actions in the action bar (task form submit, queue decision) show pending on the button and the error inline above the bar. The bar never disappears on error.
- `PhoneShell` honours all four safe-area insets. Content never scrolls under the action bar or the `BottomNav`.

### Testing

- Unit (vitest, jsdom): `PhoneShell`, `PhoneFrame` slots and marker; each archetype's typed props; `checkPageInvariants` surface split, using fixture DOM with and without the marker; `lint-design` with fixture files and a fixture MANIFEST.
- Real browser: `check:viewports` covers `phone-page` demos at phone (strict) and `kind: "page"` demos at desk27, laptop14 and tablet, plus the phone readable minimum.
- Pixels: each phone demo gets a phone baseline via `npm run screenshots:update`.

## Phases

### Phase A — design-baseline shell, family, device policy, lint

Tickets, filed now:

- `phone-surface-phone-shell` — `PhoneShell`, `PhoneFrame`, the `phone-page` kind seam, ADR-0019, the RULES rule 12 amendment.
- `phone-surface-device-policy` — the `tablet` device, the surface split in `checkPageInvariants`, STYLE.md "The devices". Independent.
- `phone-surface-lint-design` — `phoneSurface` in the `pageShell` rule. Independent.
- `phone-surface-launcher`, `phone-surface-lookup-list`, `phone-surface-detail-stack`, `phone-surface-task-form`, `phone-surface-kpi-summary`, `phone-surface-thread`, `phone-surface-decision-queue`, `phone-surface-document-view` — one per archetype, each `depends_on: [phone-surface-phone-shell]`.

Done when `docs/archetypes/MANIFEST.json` lists the eight `phone-page` entries, the gallery renders each phone demo, and the roadmap's acceptance lines for lint and device policy hold.

### Phase B — brickshop-manager pilot

Move the 11 routes under `MobileToolsLayout` (`src/App.tsx:162-182`) onto `PhoneShell` and phone archetypes. Declare `phoneSurface` in the lint config. Retire the grandfathered entries from #2056. Decomposed after phase A drains.

### Phase C — behandlungskompass patient portal

After its design-baseline bump from v0.55.2: `src/app/(portal)/portal/layout.tsx` onto `PhoneShell` (PortalNav becomes `BottomNav` items). Pages onto phone archetypes. Remove the rounded card override, the hand-built action bar (`decision-form.tsx:11`) and the `portal-mobile-page-gutter` fix. Staff pages stay work surface (tablet + desktop). Decomposed after phase A drains.

### Phase D — controlling-app reporting phone surface

A new phone route group: KPI home (`phone-kpi-summary`), asset status (`phone-detail-stack`), report PDFs (`phone-document-view`). Read-only. Desktop pages drop their phone-only fix tickets under the readable minimum. Plan comments (`phone-thread`) come later. Decomposed after phase A drains.

## Out of scope

- Making any desktop work-surface page phone-shaped.
- A native app or PWA install flow.
- Gesture libraries beyond what the decision queue's swipe needs (pointer events, no new dependency unless the ticket proves the need).
