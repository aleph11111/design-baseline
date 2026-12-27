# Changelog

One entry per `package.json` version (`## v<version>`), newest first. Each records what changed, what a consumer must do, and whether it is breaking. `scripts/verify-package-version.mjs` fails `npm test` on a version bump without an entry here. Per-archetype removals live in the migration table in `docs/PACKAGE.md`.

## v0.133.0

- **Added (`editable-table` 1.0, contract 1.0, ADR-0021):** a `kind: page` archetype for correcting one to three values on many rows: typing with Enter / arrow keys, paste from a spreadsheet, shift-click ranges, bulk actions, undo, and one save. Exports `EditableTableShell`, `useCellDrafts`, `parseClipboardGrid`. Scaffold with `design-baseline new-page editable-table <Name>`.
- **Added (labels):** `changedCells`, `invalidCells`, `cellsPasted`, `discardChanges`.
- **Consumer:** none. A project that passes a complete `BaselineLabels` object must add the four labels.
- **Breaking:** no.

## v0.132.0

- **Changed (internal):** small helpers that existed in two to five copies exist once: the default link renderer, the media-query subscription, the badge variant of a workflow tone, the required marker, the error text, the sidebar's nav list and the toolbar-band condition. The props of `CrudDialogFooter`, `FormPageActions` and `WizardShell` are derived from the component they wrap. MANIFEST: `analytics-dashboard` 4.11, `crud-dialog` 3.14, `form-page` 3.4, `grouped-list` 4.10, `import-wizard` 3.11, `kanban-board` 3.11, `list-with-detail` 4.18, `phone-decision-queue` 1.3, `phone-detail-stack` 1.5, `phone-status-overview` 1.5, `raw-select` 1.4.0, `transaction-document` 1.13.
- **Fixed:** on a coarse pointer (a touch tablet) controls have their touch size on the first client render, not only after an effect.
- **Added:** `useMediaQuery` (`hooks/use-mobile`), `errorText` (`lib/utils`), `RequiredMarker` (`ui/label`).
- **Consumer:** nothing to do; the public props are unchanged.
- **Breaking:** no.

## v0.131.0

- **Removed:** props and exports nobody uses, with one migration row each in `docs/PACKAGE.md`: `CRUD_ERRORS`, `useCrudErrors` and `DEFAULT_CRUD_DIALOG_LABELS` (`crud-dialog` 3.13), `StatementRow` `indent` (`statement-with-filters` 2.15), `MatrixGridShell` `getRowId` (`matrix-grid` 4.2), `TextareaField` `helperText` (`raw-textarea` 1.4), `BottomNavItem` `end`, and the `MAX_INLINE_FIELDS` and `PAGE_SHELL_FRAME_KEYS` exports of `PageFrame`.
- **Removed (internal, not in any barrel):** `SurfaceFrame` `overflow` and `ref`, and the `LABEL_MIN` and `TableBulk` exports. A vendored copy that uses `overflow="auto"` needs its own inner horizontal scroller.
- **Removed (dependency):** `vaul`. No component used it (ADR-0022).
- **Consumer:** none of the known projects uses any of these from the package, so the bump needs no edit. A project that imports `vaul` itself must list it in its own `package.json`.
- **Breaking:** yes, for code outside the known projects that still uses one of the names above.

## v0.130.1

- **Fixed (`settings-table` 3.12):** the header cell of the actions column has a name for screen readers, as `list-with-detail` already had.
- **Changed (internal; `list-with-detail` 4.17, `matrix-grid` 4.1, `structure-builder` 1.3):** the bulk-selection handlers, the row checkbox label, the previous/next buttons, the row presentation setup and the rule "one primary action per header" exist once instead of once per shell.
- **Consumer:** nothing to do; the public props are unchanged.
- **Breaking:** no.

## v0.130.0

- **Fixed (labels):** more default strings follow the label preset, so a German page no longer shows them in English: `ErrorBoundary` on a page with `<html lang="de">` and no provider, `FeedbackButton`, `KeyValueRow` (`detail-overview` 4.13), the highlight marker of `StatementTable` (`statement-with-filters` 2.14), and the phone pages `phone-document-view` 1.4 (contract 1.3), `phone-lookup-list` 1.3 (contract 1.2), `phone-thread` 1.3 and `phone-decision-queue` 1.2. English text is unchanged, and every per-call label still wins.
- **Added (labels):** 27 keys in `BaselineLabels`, from `valueMissing` to `queueDone`.
- **Removed (labels):** the `BaselineLabelsContext` export. It returned English on a German page without a provider. Use `useLabels()`; a class component renders a small function component that calls it.
- **Consumer:** a German project can drop overrides that only translated these strings. A project that passes a complete `BaselineLabels` object must add the new keys. A German browser test that looks for one of the English strings must look for the German one.
- **Breaking:** only for code that imports `BaselineLabelsContext`; no known project does.

## v0.129.1

- **Fixed (`list-with-detail` 4.16, `feed-inbox` 3.9):** Enter or Space on a control inside a clickable row, such as its `⋯` menu, no longer opens the row too. The card-grid and action-row presentations did this; every clickable row and cell now ignores keys that come from a control inside it.
- **Fixed (`testing/invariants`):** the `InvariantCode` type lists `figureOverflow`, so a TypeScript project can name it in `knownGaps`.
- **Consumer:** none.
- **Breaking:** no.

## v0.129.0

- **Changed (phone surface, ADR-0020 §5):** from `md` up, `PhoneShell` shows the same nav as the top row of the header surface instead of a bar at the bottom, and every phone page's content is one centred column of at most 1040px. Below `md` nothing changes but the label fix below.
- **Changed (`phone-status-overview` 1.4, contract 1.3):** two card columns from `md` up, source order unchanged.
- **Changed (`phone-task-form` 1.2, contract 1.2; `phone-thread` 1.2, contract 1.2; `phone-decision-queue` 1.1, contract 1.1):** one column of at most 640px from `md` up.
- **Changed (`phone-lookup-list` 1.2, contract 1.1):** the pinned search band sits under the top nav.
- **Fixed (`BottomNav`):** long item labels are cut off with an ellipsis; at phone width they ran into each other.
- **Added (layout):** label `mainNav`, the nav's accessible name at the top. `nav.navLabel` still overrides it at every width.
- **Consumer:** look at every phone route at desktop width after the bump; this reaches all of them. Drop a wrapper that limited the width. A project that passes a complete `BaselineLabels` object must add `mainNav`. Server markup and jsdom keep the phone form ("Bottom navigation"); a browser test at desktop width finds "Main navigation".
- **Breaking:** no.

## v0.128.0

- **Added (tokens, ADR-0020 §4):** optional roles `--brand-header`, `--brand-header-foreground` (HSL triplets) and `--brand-header-radius` for the phone surface's header. Unset, every phone page looks as before.
- **Added (`phone-status-overview` 1.3, contract 1.2; `phone-detail-stack` 1.4, contract 1.3; `phone-task-form` 1.1, contract 1.1):** `line`, a name plus small text actions above the title. It scrolls away; the title row stays.
- **Added (`phone-status-overview`):** `progress` takes `steps` instead of `value` and draws them as a `ProgressPath`. Title and progress now share the header surface.
- **Added (`phone-task-form`):** `task="decision"` puts the header on the attention role. The contract says when a task is a decision.
- **Fixed (`phone-status-overview`):** the accented card's note takes its ink from `--attention-foreground` when that role is set; in a dark theme it could vanish.
- **Consumer:** none. A project that stacks its own band over a phone page can drop it for `line`. Code that reads `PhoneStatusProgress["value"]` must handle `undefined`.
- **Breaking:** no.

## v0.127.0

- **Added (layout, ADR-0020 §3):** `ProgressPath` draws progress as real steps, each with its own state (`done`, `current`, `open`, `choice`). Unlabelled steps render the snake (the plain `Progress` bar from 13 steps), labelled steps the line, grouped by phase. New type exports `ProgressPathProps`, `ProgressPathStep`; new label key `choicePending`.
- **Deprecated:** `ProgressTracker`. It still ships and renders as before.
- **Fixed:** `ScrollCue` shows its fade at the inline end under `dir="rtl"` (it sat at the right edge and never switched off).
- **Consumer:** a project that passes a complete `BaselineLabels` object must add `choicePending`. New progress displays use `ProgressPath`; existing `ProgressTracker` users can stay for now.
- **Breaking:** no.

## v0.126.0

- **Added (`grouped-list` 4.9, contract 4.8; `detail-overview` 4.12, contract 4.7; ADR-0020 §2):** optional typed `lead`, the page's one surface filled with `--primary`. On `grouped-list` it is `{ line?, title, content?, action?, renderLink? }` between the page header and the first card. On `detail-overview` it is `{ line?, content? }` and holds the record's own header: the `h1`, badges and primary action render inside it, every other action goes behind `⋯`, the back link stays above. No lead renders under a parent page. Beside a lead with an `action` the header's primary renders as a secondary button. New type exports `PageLead`, `RecordLead`.
- **Consumer:** none. Pass `lead` only where one thing counts more than the rest, never for a row of metrics.
- **Breaking:** no.

## v0.125.0

- **Added (tokens, ADR-0020 §1):** optional brand roles `--brand-canvas`, `--brand-chrome` (with `--sidebar-muted-foreground` and `--sidebar-marker` for the ink on it), `--attention` / `--attention-foreground`, `--marker`, `--font-display` and `--radius-surface`. The layer reads each with today's value as the fallback. New utilities: `bg-surface-page`, `*-attention`, `*-attention-border`, `*-attention-foreground`, `*-marker`, `font-display`, `rounded-surface`.
- **Changed:** cards and framed surfaces use `rounded-surface` (was `rounded-lg`), the page title and the `StatTile` value carry `font-display`, and the `AppShell` header slot and `PhoneShell` use `bg-surface-page` (was `bg-background`). The accented `phone-status-overview` card uses the `attention` utilities and the current `ProgressTracker` dot uses `marker`. Same pixels while no role is set. Touches the primitives of `detail-overview` 4.11, `list-with-detail` 4.15, `analytics-dashboard` 4.10, `kanban-board` 3.10, `phone-status-overview` 1.2, `phone-detail-stack` 1.3, `phone-document-view` 1.3 and `phone-lookup-list` 1.1.
- **Consumer:** none. To use a role, set it in `tokens.css` for both themes or neither (docs/STYLE.md "Optional brand roles"). A test that looks for `rounded-lg` on a baseline card must look for `rounded-surface`.
- **Breaking:** no.

## v0.124.1

- **Fixed (tokens):** light-theme `--muted-foreground` darkened from `215.4 16.3% 46.9%` to `215.4 16.3% 42%` so secondary text meets WCAG AA (4.5:1): 4.93:1 on the sidebar, 5.18:1 on `--muted`, 5.67:1 on `--background` (was 4.14 / 4.34 / 4.75). Dark theme unchanged.
- **Consumer:** none. Secondary text is slightly darker in the light theme; a project that overrides `--muted-foreground` itself keeps its own value.
- **Breaking:** no.

## v0.124.0

- **Fixed (`kanban-board` 3.9):** `BoardColumn` renders its title as an `h2` (was `h3`), so the board no longer skips a heading level under the page `h1` (WCAG 1.3.1). Visuals unchanged (same label-rung class).
- **Consumer:** none; update any test that queries the column heading with `level: 3` to `level: 2`.
- **Breaking:** no — markup level only.

## v0.123.0

- **Added (`statement-with-filters` 2.13, contract 2.11):** `StatementTotalRow` takes the optional `trailing?: ReactNode` that `StatementRow` has: markers after the label that never truncate, sit outside the tooltip trigger, are not repeated in the tooltip, and take the row's label colour (the light text on the dark grand-total fill). Same `RowLabel` path as `StatementRow`, no second implementation. Demo: an amber "Includes adjusted figures" dot on the subtotal and the grand total that contain the year-end valuation adjustment.
- **Consumer:** pass the adjusted-figure marker to `StatementTotalRow` `trailing` on total and grand-total lines.
- **Breaking:** no — omitted, the row is unchanged.

## v0.122.0

- **Added (`statement-with-filters` 2.12, contract 2.10):** `StatementTable` takes up to 14 figure columns (a rolling 13 months plus a total). `statementTemplateClass(14)` / `statementGridClass(14)` return the 14-column template (`gap-x-2`, `repeat(14,minmax(max-content,1fr))`, label cap `calc(100% - 119rem)`); counts 1–13 emit byte-identical classes; 15 still throws. Demo: Year "Rolling 13 months" (December 2025 first) — with the Federation entity, 14 figure columns (`?variant=rolling`, swept by `check:viewports` with `figureOverflow`).
- **Consumer:** none — a 14-column `StatementTable` that threw now renders.
- **Breaking:** no.

## v0.121.0

- **Fixed (`statement-with-filters` 2.11, contract 2.9):** a figure never paints over the neighbouring column. `StatementTable` now sets its column template once on the table (`statementTemplateClass(count)`, new export of `archetypes/shared`) and the header and every row are CSS subgrids of it, so each figure track is at least as wide as its widest figure (and the `3.75rem` floor). The label column takes about a quarter of the table while the figures fit, yields down to `min(11.25rem, max(7rem, 25%), 40cqw)` (truncating; never wider than the old label) when they need the room, and only then does the table scroll sideways. The static per-count `min-w` is gone: the scroll threshold is the figures' own width. `check:viewports` gains the `figureOverflow` invariant (any figure cell of any figure table wider than its track fails, at every device) and the `?variant=federation` demo: 13 columns of 7-digit figures with decimals and accounting negatives (Entity selector "Federation").
- **Changed:** `statementGridClass(count)` now returns the subgrid ROW class, which only lays out inside a `FigureTable` given `template={statementTemplateClass(count)}` (`StatementTable` does this). `FigureTable` gains the optional `template` prop; without it (the report) the markup is unchanged.
- **Consumer:** nothing to do for `StatementTable` users. Wherever the figures already fit, the layout is unchanged; where they did not (a 13-column statement with 7-digit or decimal figures at laptop width), the label narrows or the table scrolls instead of figures overlapping. On a table narrower than its figures (tablet, phone) the label now sits at its floor while the figures scroll.
- **Breaking:** no for `StatementTable`; a direct `statementGridClass` caller outside `FigureTable` must add the `template`.

## v0.120.0

- **Added (`statement-with-filters` 2.10, contract 2.8):** `StatementTable` `highlightColumns?: readonly number[]` (indices into `columns`) and `highlightLabel?: string`. A highlighted column's header cell and its cell in every `StatementRow` / `StatementTotalRow` (grand total included) take one fixed opaque tint (`--color-status-info-bg` over the card), and the header shows a dot marker named by `highlightLabel` (default "Different source than base period"). Rows read the set from the table, so no per-row prop. Index 0 and out-of-range indices are ignored. Keyed by the Layer 6 highlighted-column rule. Demo: 2026's November and December as forecast months.
- **Consumer:** pass the non-base-period month indices as `highlightColumns` instead of tinting cells by `className`; use your legend's wording as `highlightLabel`.
- **Breaking:** no — omitted, the markup is unchanged.

## v0.119.0

- **Added (`statement-with-filters` 2.9, contract 2.7):** three optional `StatementRow` props.
  - `disclosure?: { expanded; onToggle; label }` — a chevron button with `aria-expanded` before the label, outside the tooltip trigger (type `StatementRowDisclosure` exported).
  - `trailing?: ReactNode` — markers after the label that never truncate and are not repeated in the tooltip.
  - `kind?: "adjustment" | "kpi"` — the warning-tinted adjustment row and the italic KPI label, keyed by the Layer 6 row kind rule.
  - Rows stay one line at the one 32px height on every density; under touch density the disclosure button and trailing links / buttons get a 44pt hit-area overhang that never reaches a neighbouring row's control. Demo: collapsible group rows, an adjustment row with a badge and a rule link, a deviation icon and italic KPI rows.
- **Consumer:** move disclosure chevrons and markers out of `label` into `disclosure` / `trailing`; set `kind` on adjustment and KPI rows instead of styling them at the call site.
- **Breaking:** no.

## v0.118.0

- **Changed (`statement-with-filters` 2.8, contract 2.6):** every `StatementRow` / `StatementTotalRow` is one line at a fixed 32px height. The label truncates; its full text plus the new optional `code` prop show only in a hover / keyboard-focus tooltip (`StatementTable` mounts the tooltip provider). Hierarchy is the new `tier` prop: `StatementRow tier="group" | "subgroup" | "leaf"` (default `leaf`) and `StatementTotalRow tier="total" | "grand-total"` (default `total`; `grand-total` is the bottom line of a tree statement), rendered as label weight plus a whole-row background; `grand-total` is the dark row. Figures stay regular weight (ADR-0009). A `null` figure cell renders a muted dash. The label column is about 25% of the table and pinned on horizontal scroll; `statementGridClass` now covers 1–13 numeric columns, and twelve month columns fit a 1512px laptop table.
- **Deprecated:** `StatementRow.indent` is accepted and ignored (no indentation is rendered).
- **Tree statements flatten until `tier` is set:** without it every row renders as a leaf (no indentation any more), so set `tier` when you bump.
- **Consumer:** set `tier` on each row from the tier keying rule (contract Layer 6), drop `indent`, pass `code` instead of printing codes in the label, and pass `null` for zero figures. Existing statements with up to six columns keep working, but every row now renders on one line at one height and the totals row uses an opaque tint.
- **Breaking:** no at the type level (API-compatible), but a visual change to every statement — and a `null` figure cell, which used to render nothing, now renders the muted dash (pass `""` to keep a cell blank).

## v0.117.0

- **Added (`lint:design`, `pageShell` rule):** a page with no direct shell import passes when one of its relative imports is a module that itself imports exactly one `kind: "page"` / `kind: "phone-page"` shell (server `page.tsx` + client `*-screen.tsx`). One level, no recursion; unresolved or zero/several-shell modules keep the error. Pattern documented in `docs/CHOOSING-A-SURFACE.md`.
- **Consumer:** after bumping, delete `page.tsx` exclusions that only existed because the page renders a local screen. Check any `grandfathered` entry: one that now passes fails with "remove it from `grandfathered`".
- **Breaking:** no.

## v0.116.1

- **Fixed (`PhoneDetailStackShell` link rows):** a row's status is in its accessible name exactly once. The screen-reader-only status text is now skipped when the visible `secondary` line already contains the status label, so a screen reader no longer reads it twice. A row without that echo (or without `secondary`) still announces its status. Visual render unchanged.
- **Consumer:** none required. If your `renderLink` adds its own `aria-label` that repeats the status, drop it.
- **Breaking:** no.

## v0.116.0

- **Added (`PhoneStatusOverviewShell`, contract v1.1):** card actions take an optional `href` and render a real link (44pt target, link role); optional `renderLink` prop for router links, default plain `<a href>`. Disabled/pending `href` actions render non-navigable (`aria-disabled`, no `href`). Demo state `?state=links`.
- **Consumer:** none required; without `href` the render is unchanged. Pass `renderLink` to use the router's link component.
- **Breaking:** no.

## v0.115.0

- **Added (`phone-document-view` v1.2, additive):** an optional `intro` node above the upload form (rendered only with `upload`; plain descriptive text), and an optional `upload.success` node announced via `role="status"` above the pinned action. When `success` and `error` are both set, only `error` shows. Demo state `#/phone/phone-document-view?state=upload-success`. No new MANIFEST slug. Alternative considered: a new archetype — rejected, the page stays one phone-surface archetype (ADR-0019).
- **Consumer:** none required; behandlungskompass `/portal/dokumente` can pass `intro` and `upload.success`.
- **Breaking:** no.

## v0.114.0

- **Added (`phone-detail-stack` v1.2, additive):** a `content` prop on a card (consumer-supplied prose, after facts and rows, wraps inside the card) and `onOpenChange(open)` on a collapsible card. A closed collapsible content card (`collapsible`, `defaultOpen: false`) is the disclosure for long-form text; the consumer observes its open event. Demo state `#/phone/phone-detail-stack?state=prose`. No new MANIFEST slug. Alternative considered: a new archetype — rejected, both pages stay in one phone-surface family (ADR-0019).
- **Consumer:** none required; behandlungskompass `/portal/plan/[strecke]/[step]` can adopt the prose step shape.
- **Breaking:** no.

## v0.113.0

- **Tooling:** `bin/design-baseline-playwright.mjs` is now tracked as `100755`, so `npx design-baseline-playwright` works after a git-tag install without a manual `chmod`. New `scripts/bin-executable.test.mjs` asserts every `package.json` `bin` target is `100755`.
- **Consumer:** bump to v0.113.0; no other action.
- **Breaking:** no.

## v0.112.0

- **Demos (`phone-document-view`, `phone-thread`, `phone-task-form`, `phone-lookup-list`):** each demo honours the shared `?state=loading|empty|error` names (docs/archetypes/README.md) with a distinct view instead of the default; existing `?state=` and `?variant=` names are unchanged. No component change.
- **Consumer:** none.
- **Breaking:** no.

## v0.111.0

- **Docs/tests (`transaction-document`):** the 44pt lock popover trigger and `LedgerTable` figure input are density-keyed, not breakpoint-keyed (ADR-0017). New `LedgerTable.touch.test.tsx` pins it: no provider and `density="default"` keep the default step, `density="touch"` lifts both to 44pt. No runtime change.
- **Consumer:** a phone consumer rendering `transaction-document` outside `AppShell` mounts `ControlDensityProvider` (or `density="touch"`) for those 44pt targets; see the v0.99.0 note and `docs/STYLE.md` "App touch density".
- **Breaking:** no.

## v0.110.0

- **Added (`PhoneThread`, contract v1.1):** optional `notice` banner above the thread (visible in loading/empty/error), optional `meta` on a message's status row (shown also while pending/failed), and optional `composer.extra` control beside the field in the action bar (e.g. a topic select). A prefilled draft already works through `composer.value`. Demo shows all three.
- **Consumer:** none required; with none of the new props the render is unchanged.
- **Breaking:** no.

## v0.109.0

- **Added (`PhoneDocumentView`, contract v1.1):** optional `upload` (category select, file input, submit pinned in the action bar; `pending`, `error`; a failure keeps the chosen file), optional per-document `status` (`{ label, tone }` badge), and `onOpen`/`onClose` are now optional: without `onOpen` rows are plain, not tappable. New label keys `uploadCategory`, `uploadCategoryPlaceholder`, `uploadFile`, `uploadSubmit`, `uploadPending`. Demo states `upload`, `upload-pending`, `readonly`.
- **Consumer:** none required; with none of the new props the render is unchanged.
- **Breaking:** no.

## v0.108.0

- **Added (`phone-detail-stack` v1.1, additive):** a card body of link `rows` (`PhoneDetailRow`: label, `href`, optional secondary text, status icon from the shared tone) as an alternative to or alongside `facts`, and `collapsible` / `defaultOpen` on a card (the header becomes a 44px toggle exposing `aria-expanded`). `facts` is now optional. Demo state `#/phone/phone-detail-stack?state=plan`. No new MANIFEST slug.
- **Consumer:** none required; behandlungskompass `/portal/plan` can adopt the grouped plan shape.
- **Breaking:** no.

## v0.107.0

- **Added (`design-baseline/archetypes/phone-status-overview`, MANIFEST `kind: "phone-page"`, key `Ps`): `PhoneStatusOverviewShell`**, a read-only phone status screen (ADR-0019): an optional progress header (value plus current-phase label, which is also the bar's accessible value text) over an ordered stack of cards. A card has an optional title, a `note` clamped to three lines, a free body (`children`) and zero to two `actions`; an `accent: true` card is the decision card, with a required title and exactly one `action` (both enforced by the types). `headerActions` passes to `PhoneFrame`'s sticky header. No bottom action bar; loading, empty and error render through the shared state view. Contract: `docs/archetypes/phone-status-overview.md`; gallery demo `#/phone/phone-status-overview` (hash variants `loading`, `empty`, `error`).
- **Baselines:** new `tests/screenshots/phone/phone-status-overview.png`. The 19 `desk27` baselines change only in the gallery sidebar strip (x16–187, y1140–1439), which gains the "Phone status overview" entry. `detail-overview` and `transaction-document` keep trunk's content area: their stale version badges (`v4.9` vs the rendered `v4.10`, 225/162 px, under the 0.1% tolerance) are a pre-existing trunk drift, not part of this change.
- **Consumer:** none required; a phone status/portal home renders `PhoneStatusOverviewShell` instead of waiting on the gap.
- **Breaking:** no.

## v0.106.0

- **Donor (tests):** `tests/screenshots.spec.mjs` carries one `kind: "phone-page"` loop (phone device only, `#/phone/<slug>`) instead of two that wrote the same `<slug>.png`; baselines for all eight phone archetypes already exist and are unchanged. A new `phone-page` MANIFEST entry is picked up with no spec edit. Alternative considered: close the ticket as subsumed — the dedupe was the only remaining work.
- **Consumer:** none required.
- **Breaking:** no.

## v0.105.0

- **Changed (gallery, donor-dev only):** every `kind: "phone-page"` archetype's `#/a/<slug>` page shows one phone device per state: default plus the standard `?state=loading|empty|error`, with no per-archetype wiring (`PHONE_STANDARD_STATES`; archetype extras such as decision-queue's `last`/`undo` stay additive in `PHONE_EXTRA_STATES`).
- **Donor:** `check:viewports` sweeps `?state=loading|empty|error` of every phone-page archetype at the phone device, strict. `docs/archetypes/README.md` documents the state vocabulary.
- **Consumer:** none required.
- **Breaking:** no.

## v0.104.1

- **Fixed (`hooks/use-mobile`):** `useIsMobile` / `useIsBelowXl` now seed synchronously from `matchMedia(...).matches` via `useSyncExternalStore` (server snapshot `false`), so a phone or tablet no longer paints the desktop layout for one frame before snapping. Both hooks share one implementation; without `matchMedia` (jsdom) they return `false`.
- **Consumer:** tests that stub `matchMedia` must return `matches` for the query (e.g. `matches: window.innerWidth <= <max-width px>`); a stub with a constant `matches: false` no longer follows `innerWidth`.
- **Breaking:** no.

## v0.104.0

- **Changed (`PageFrame` / `SettingsTableBody` toolbar band):** below the `xl` breakpoint (1280px viewport) the band renders the filter-sheet band — Filter button, summary, count, View icon — instead of inline fields, so touch tablets (1180px) and narrow laptop windows no longer overflow with 4 joined-label fields. At `xl` and wider nothing changes (inline up to `MAX_INLINE_FIELDS`, the rest in the sheet). New `useIsBelowXl` next to `useIsMobile` in `hooks/use-mobile`.
- **Donor:** `check:viewports` gains a toolbar-band collapse case on the new four-field `page-frame` demo band at the tablet device and the sweep widths (sheet below 1280, four inline at 1280).
- **Consumer:** tests that stub `matchMedia` and render a desktop band must set `window.innerWidth >= 1280` (jsdom defaults to 1024); a consumer `vi.mock` of `hooks/use-mobile` must also provide `useIsBelowXl`. A route skipped for `toolbar-band-collapse-below-xl` can be un-skipped.
- **Breaking:** no.

## v0.103.0

- **Added (`phone-decision-queue`):** optional `emptyAction?: React.ReactNode` on `PhoneDecisionQueueShell`, the exhausted-queue state's single next-step action (passed to the empty `StateView`'s `action`). Ignored while loading, on error, or while cards remain; omitted renders as before.
- **Consumer:** opt-in, e.g. a "Check for new items" button once the queue is empty.
- **Breaking:** no.

## v0.102.0

- **Changed (`ui/sidebar` under touch density):** the collapsed icon rail keeps 44pt: `SidebarMenuButton` (every size) lifts from `!size-8` to `!size-11`, and `--sidebar-width-icon` widens from `3rem` to `4rem` so the buttons fit. Non-touch rails stay 32px / `3rem`. The `SidebarGroupLabel` is now `hidden` in the icon rail (was `-mt-8 opacity-0`, which overlapped the first row and stayed tabbable).
- **Donor:** `check:viewports` gains a tablet collapsed-sidebar case (any rail control under 44pt, or a menu button overflowing the rail, fails; plus the page invariants). The gallery's `DemoSwitcher` sizes its rail cell 44px under touch density.
- **Consumer:** a consumer-supplied `aboveNav` switcher owns its own compact size (the library cannot resize it): size its icon-rail variant 44px (`h-11 w-11`) under touch density, as the `aboveNav` prop doc now says.
- **Breaking:** no.

## v0.101.0

- **Fixed (`phone-lookup-list`, `phone-detail-stack`):** field/fact rows are keyed by index plus label, so two rows with the same label no longer raise a React duplicate-key warning. `PhoneLookupList` no longer puts `aria-live` on the whole results list (a screen reader re-read every card on each change); the loading plane keeps its `role="status"`.
- **Fixed (gallery, donor-dev only):** the phone-lookup-list demo reads its `?state=` hash per mount instead of at module load.
- **Consumer:** none required.
- **Breaking:** no.

## v0.100.0

- **Added (`PhoneFrame`):** optional `headerActions` slot, icon buttons pinned right of the title in the sticky header (`data-slot="phone-frame-header-actions"`). Unset, the header DOM is unchanged.
- **Changed (`phone-launcher`):** `headerActions` now renders in that frame header and stays visible while the grid scrolls, instead of a band at the top of the body. Prop API unchanged. The `phone-launcher` pixel baseline is re-recorded.
- **Consumer:** none required.
- **Breaking:** no.

## v0.99.0

- **Changed (`AppShell` / `ControlDensityProvider` unset `density`):** resolves to touch below `md` **or** on a coarse primary pointer (`(pointer: coarse)`), not below `md` alone. A touch tablet (the `tablet` device, 1180x820 `hasTouch`) now gets 44pt default-size controls and the roomy surface step (ADR-0017). Mouse/trackpad desktops and touch laptops with a trackpad (`pointer: fine`) are unchanged and keep the compact step.
- **Changed (`ui/sidebar` under touch density):** `SidebarMenuButton` (`default`/`sm`) and `SidebarMenuSubButton` rows lift to `h-11`; `SidebarRail` renders nothing (the 44pt `SidebarTrigger` toggles). Applies on phones' sidebar sheet too.
- **Changed (`transaction-document` 1.12):** `LedgerTable` figure inputs and the lock popover trigger reach 44pt under touch density (were keyed to below `md`).
- **Consumer (`transaction-document` outside `AppShell`):** the 44pt lock popover trigger (`parts.tsx` `LockPopover`) and `LedgerTable` figure input are density-keyed (ADR-0017), no longer `max-md:`. A phone consumer without `AppShell` must mount `ControlDensityProvider` (or `density="touch"`) to keep them at 44pt; with no provider or `density="default"` they render the 24px / 30px default step, on purpose. Checked: `matrix-grid/MatrixCell.tsx` was already density-keyed before v0.99.0; the only other lost `max-md:` rule was the `detail-overview` demo's document links (a demo, not shipped).
- **Donor:** `check:viewports` enforces `tapTargets` at tablet (the `TABLET_GAPS` known gap is gone); tablet screenshot baselines re-recorded.
- **Consumer:** drop any tablet `tapTargets` known-gap entries; re-record tablet screenshot baselines if your pages render at `tablet`. Pin `density="default"` to keep the compact step on touch tablets.
- **Breaking:** no for the API; tablet layouts grow (44pt controls and sidebar rows, roomy surfaces).

## v0.98.0

- **Fixed (`SearchInput`):** at the touch step (`inputSize="lg"`) with `clearable`, the clear button is its own 44x44 cell beside the input (flex row) instead of an absolutely positioned button over the input edge, so the input keeps its full tap area and `check:viewports` reports no tap overlap. The `pr-16` reserve and `-mr-2.5` offset are gone for that case; the layout depends on props only, so the input is never remounted while typing. sm/default sizes and the `count` badge are unchanged.
- **Consumer:** none required; phone surfaces may set `clearable` on a touch-density `SearchInput`.
- **Breaking:** no.

## v0.97.1

- **Fixed (`PhoneDocumentView`):** Download and the Share fallback no longer navigate the app tab away for a cross-origin PDF (browsers ignore the `download` attribute cross-origin). A cross-origin `url` now opens in a new tab (`target="_blank"`, `rel="noopener"`).
- **Added (`PhoneOpenDocument.downloadUrl?`):** a download address the server answers with an attachment header; Download uses it instead of `url`. `filename` is honoured only for same-origin or blob addresses. Other archetypes were checked; none generate a download anchor.
- **Consumer:** none required; supply `downloadUrl` to save cross-origin files instead of opening them.
- **Breaking:** no.

## v0.97.0

- **Added (`design-baseline/archetypes/phone-thread`, MANIFEST `kind: "phone-page"`): `PhoneThread`**, a chronological message thread for the phone surface (ADR-0019). Messages run oldest to newest with the newest at the bottom (the page opens scrolled to it), the composer is pinned in the action bar, a send in flight shows pending and a failed send shows its error inline above the field (the bar never disappears), and loading, empty and error render through the shared state view. A message of the person's own can be `pending` or `failed` (with `onRetry`). Contract: `docs/archetypes/phone-thread.md`; gallery demo `#/phone/phone-thread` (hash variants `empty`, `send-pending`, `send-error`, `loading`, `error`).
- **Added (`PhoneFrame`):** optional `actions.lead`, content pinned in the action bar above the buttons (the thread's composer field).
- **Gallery/tests (donor-dev only):** the gallery sidebar's "Phone archetypes" group gains "Phone thread". That moves the sidebar on every screenshot that shows it in full, by more than the screenshot tolerance (`maxDiffPixelRatio: 0.001`), so the affected `desk27` baselines are re-recorded (CI's `screenshots` job failed 19 desk27 tests with the old ones); no page body renders differently. New phone baseline `tests/screenshots/phone/phone-thread.png`.
- **Consumer:** none required; additive.
- **Breaking:** no.

## v0.96.0

- **Added (`design-baseline/archetypes/phone-kpi-summary`): the `phone-kpi-summary` phone-page archetype (v1.0).** A read-only phone screen: KPI tiles (label, pre-formatted value, context line, one drill-in each, 44px targets) plus one chart card, rendered through `PhoneFrame`; loading, empty and error render through the shared state view. `PhoneKpiSummary` takes `tiles`, `chart`, `isLoading`, `error`, `onRetry`, `emptyMessage`, `labels`. Contract `docs/archetypes/phone-kpi-summary.md`; demo on `#/phone/phone-kpi-summary` (`?state=loading|empty|error`). `check:viewports` covers it at phone, strict.
- **Gallery/tests:** the new archetype adds a second item to the gallery sidebar's "Phone archetypes" group, which moves the sidebar and so every desk27 and laptop14 gallery screenshot; those baselines are re-recorded for that reason only (CI's `screenshots` job failed 21 desk/laptop tests on this branch with the old ones, no work-surface component changed). The phone baseline is `tests/screenshots/phone/phone-kpi-summary.png`, recorded by the existing phone-page loop.
- **Consumer:** none required; import the export to adopt.
- **Breaking:** no.

## v0.95.0

- **Added (`design-baseline/archetypes/phone-decision-queue`): `PhoneDecisionQueueShell`, the phone decision queue (`kind: "phone-page"`).** One card fills the viewport and is decided by swipe or by tap. Generic over the item type; one to three consumer-defined decisions (`id`, `label`, `swipe` left / right / up; right is the affirmative side, up renders a full-width control under the card), card body as a `renderCard` slot, async `onDecide` (pending on the button, error inline above the bar, card stays), optional `onUndo`, progress line, empty-queue state, and `loading` / `error` rendered through `StateView`. Renders through `PhoneFrame` in its `owned` viewport mode; pointer events only (the pointer is captured only once a drag starts, so a tap on a control inside the card still works), no new dependency. Contract: `docs/archetypes/phone-decision-queue.md`.
- **Added (gallery, `check:viewports`, screenshots):** the demo shows the live queue plus last-card / undo / empty / loading / error states; `check:viewports` asserts every decision target and the Undo control is at least 44px and inside the safe area; the phone baseline is recorded.
- **Consumer:** none required; import `design-baseline/archetypes/phone-decision-queue` for a swipe/tap triage page.
- **Breaking:** no.

## v0.94.0

- **Added (`design-baseline/archetypes/phone-lookup-list`): `PhoneLookupList`, a `kind: "phone-page"` archetype (MANIFEST `PLk`, contract `docs/archetypes/phone-lookup-list.md`).** A phone page that finds one record by typing: a search band pinned under the `PhoneFrame` header with an optional type filter, a stack of tappable multi-field result cards (label/value fields, chevron, `onSelect`), the derived query states idle / loading / error / no-match / results through the shared state view (`resolveLookupState`), and an optional `fallback` panel below the results in every non-idle state. The consumer owns the fetch and any debounce.
- **Added (`check:viewports`):** `phonePinned` — a phone page's `[data-phone-pinned]` band must sit flush under the frame header after the body scrolls to its end.
- **Consumer:** none required.
- **Breaking:** no.

## v0.93.0

- **Added (`design-baseline/archetypes/phone-launcher`): `PhoneLauncher`, a `kind: "phone-page"` archetype (PhLa, ADR-0019).** The phone home: an optional header-actions band (icon buttons such as a notifications or messages popover) above a 2-column grid of large tiles (icon, title, description). A tile's `action` is a closed union: `{ href }` renders through the required `renderLink(href, children)` router adaptor and navigates; `{ onOpen }` renders a button that opens a sheet the page owns. Loading, empty and error (`isLoading`, `error`, `onRetry`, `emptyMessage`, `labels`) render through the shared list state view. Renders through `PhoneFrame`; a phone-surface page imports it as its one shell. Contract: `docs/archetypes/phone-launcher.md`.
- **Gallery/tests (donor-dev only):** the gallery sidebar's "Phone archetypes" group gains "Phone launcher". That moves the sidebar on every screenshot that shows it in full, by more than the screenshot tolerance (`maxDiffPixelRatio: 0.001`), so the affected `desk27` and `laptop14` baselines are re-recorded; no page body renders differently. New phone baseline `tests/screenshots/phone/phone-launcher.png`.
- **Consumer:** none required. A phone route group's home page can adopt `PhoneLauncher`.
- **Breaking:** no.

## v0.92.0

- **Added (`design-baseline/archetypes/phone-document-view`, `kind: "phone-page"`): a document list that opens a document as an inline PDF.** Renders through `PhoneFrame`: the list uses the shared list state view, the open document uses the browser's native PDF rendering (no new dependency), and the action bar holds Share (Web Share API, download fallback) and Download, disabled while the document loads or has failed. Also exports `shareOrDownload`.
- **Consumer:** none required.
- **Breaking:** no.

## v0.91.0

- **Fixed (`design-baseline/testing/invariants`, `actionBar`):** the check queried `[data-slot="phone-action-bar"]`, a slot no component emits, so it matched nothing and never reported a phone action bar leaving the viewport or overlapping `BottomNav`. It now queries `phone-frame-action-bar`, the slot `PhoneFrame` ships; a unit test renders real `PhoneShell`/`PhoneFrame` markup so a rename fails it. Every shipped phone archetype demo passes the now-live check.
- **Consumer:** none required. A phone-surface page whose action bar is covered by the `BottomNav` or leaves the viewport now fails `actionBar`.
- **Breaking:** no.

## v0.90.0

- **Added (`design-baseline/archetypes/phone-task-form`): `PhoneTaskForm`, a `kind: "phone-page"` archetype.** A single-column form whose primary action is pinned in `PhoneFrame`'s sticky action bar above `BottomNav`; the shell owns the `<form>` and the pinned primary submits it. `submit.pending` shows a spinner and the pending label on the button (English default derived from the label; pass `pendingLabel` in other languages); `error` renders the submit failure inline above the bar, which never disappears. `state` (`loading` / `empty` / `error`, the shared state view) replaces the fields for the form's own load; the bar stays with its primary disabled. Contract: `docs/archetypes/phone-task-form.md`.
- **Fixed (`design-baseline/testing/invariants`, `tapOverlap`):** a control under a bottom bar stacked on another bottom-pinned bar (a phone action bar on top of the fixed `BottomNav`) counts as occluded when the page can scroll it clear, not as a stolen tap.
- **Added (screenshots):** a phone baseline for `phone-task-form`; desk27/laptop14 baselines re-recorded for the gallery sidebar's longer "Phone archetypes" group.
- **Consumer:** none required. Phone-surface pages can now render `PhoneTaskForm` (lint `pageShell` picks it up from the MANIFEST).

## v0.89.0

- **Added (`design-baseline/archetypes/phone-detail-stack`): `PhoneDetailStackShell`, the first `kind: "phone-page"` archetype (Pd).** A read-only record on the phone surface: a stack of cards (title, status chip keyed to the shared workflow tone, label/value facts) through `PhoneFrame`, with an optional single primary action pinned above `BottomNav` (pending on the button, error inline above the bar). Loading, empty and error render through the shared state view; the action bar shows only once the record has loaded. Contract: `docs/archetypes/phone-detail-stack.md`.
- **Gallery/tests:** the gallery sidebar gains a "Phone archetypes" group; `tests/screenshots.spec.mjs` baselines `phone-page` archetypes at the phone device on `#/phone/<slug>`.
- **Consumer:** none required. A phone-surface page can now render this shell (RULES.md rule 12).
- **Breaking:** no.

## v0.88.0

- **Added (`design-baseline/testing/devices`):** a fourth device, `tablet` (1180x820 @2x, `hasTouch`, not `isMobile`). `devices` and `playwrightProjects` are now `desk27`, `laptop14`, `tablet`, `phone`; the donor's `check:viewports` runs every page at tablet.
- **Changed (`checkPageInvariants`):** phone checks no longer key on `isMobile` alone. `tapTargets`/`tapOverlap` run for every `hasTouch` device (tablet, phone). A route is a *phone surface* when its DOM contains `[data-slot="phone-shell"]`; at phone width a work-surface route (no marker) is held only to page overflow and `phoneNav`, and `tapTargets`, `tapOverlap`, `phoneToolbar` and `scrollCue` apply only to a phone-surface route. New `actionBar` code: a phone surface's `[data-slot="phone-action-bar"]` must stay inside the viewport and above the `BottomNav`. STYLE.md "The device triad" is now "The devices".
- **Consumer:** record tablet screenshot baselines once (`playwrightProjects` now includes `tablet`); drop `tapTargets`/`phoneToolbar`/`scrollCue` known-gap entries at phone on work-surface pages if you had them only for the phone strictness; tablet tap-target failures on existing pages are new and need fixing or a ticketed known gap.
- **Breaking:** no for the API (`hasTouch` is optional on the device argument; a hand-built device without it skips the tablet tap check); tablet adds a new project and tap-target findings.

## v0.87.0

- **Added (`design-baseline/layout`): `PhoneShell` and `PhoneFrame`, the phone surface (ADR-0019).** `PhoneShell` is a phone route group's layout: one column, the shipped `BottomNav` (kept visible at every width), all four safe-area insets, no sidebar, root `data-slot="phone-shell"`. `PhoneFrame` is the per-page frame phone archetypes render through: a sticky header (back control, title), the body, and a sticky action bar above the nav with one primary and at most one secondary action (pending spinner, inline error), plus a closed `viewport="owned"` mode with no page scroll. A page never imports `PhoneFrame` (RULES.md rule 12, amended).
- **Added (MANIFEST): `kind: "phone-page"`**, slug `phone-*` (enforced both ways by `verify:manifest`, which now also rejects an unknown kind). The gallery renders phone pages on `#/phone/<slug>` inside `PhoneShell`; `check:viewports` checks them at the phone device only, strict (shell marker, action bar above `BottomNav`, no scroll in owned mode).
- **Added (`BottomNav`):** optional `className`, merged last.
- **Consumer:** none required. Phone archetypes ship in later versions.
- **Breaking:** no.

## v0.86.5

- **Fixed (`LedgerTable`, so `TransactionDocumentShell`):** the inline figure columns re-measure once a web font has loaded (on `document.fonts.ready` and each `loadingdone`). Their widths come from a canvas `measureText` in the ledger's own font, which on a cold load of an `@font-face` font measured the fallback font and left a 7-digit column a few px too narrow, so the ledger scrolled sideways at phone until a resize or data change. The listener is removed on unmount and nothing runs where `document.fonts` is absent (jsdom).
- **Consumer:** none required.
- **Breaking:** no.

## v0.86.4

- **Fixed (`PageHeader`, `NestedPageHeading`, via a shared `unbreakableWords` helper in `HeadingRow.tsx`):** a long hyphenated string title (`PO-SUPPLIER-2026-10-000123456`) beside a wide actions cluster is no longer squeezed mid-token on any `HeadingRow` page, not only `TransactionDocumentShell`. From `@xl` each space-delimited word that can break inside itself (a hyphen or slash) is one unbreakable unit (`@xl:whitespace-nowrap`), so the title block's min-content is the whole word and the row wraps the cluster beneath the title. Words with no break point, and non-string titles, render unchanged (no extra element, so `getByText(title)` still matches a title without a hyphenated word). `TransactionDocumentShell` drops its own copy and calls the helper inside its `line-clamp-2` wrapper. Gallery: `detail-overview` gains a `?variant=worst-title` document (h1 and a `NestedPageHeading` h2, both with a long hyphenated title beside a wide cluster), swept by `check:viewports`.
- **Consumer:** correction to the v0.86.1 line: remove `titleSqueeze` known-failing entries for any `PageHeader`/`NestedPageHeading` page from this version on, not only transaction-document pages. A test that matches a hyphenated title by `getByText` should match the heading's `textContent` instead (the title is now split into spans).
- **Breaking:** no (layout only).

## v0.86.3

- **Fixed (`LedgerTable`, so `TransactionDocumentShell`):** an inline figure column is now as wide as its widest figure (never narrower than the standard 112px), measured in the ledger's own font, and the column fit (`fitColumns`, new optional `widthOf`) budgets that width. A 7-digit amount (`1.234.567,89 €`) no longer overflows its cell, which made the ledger scroll sideways at phone. In such a widened column a compact row lock drops above the figure instead of pushing it out, and the "more" line of a row's overflow columns wraps its label above a figure that does not fit beside it. Columns of small amounts are unchanged. Gallery: `transaction-document` gains a `?variant=large-amounts` document (locked Cost `1.234.567,89`, Market `1.500.000`), swept by `check:viewports`.
- **Consumer:** none required.
- **Breaking:** no (layout only; ledgers with large amounts now give the amount columns room at the label's expense).

## v0.86.2

- **Fixed (`checkPageInvariants`, `tapOverlap`):** the exemption for a bottom-pinned bar over content that can scroll clear of it now measures the remaining scroll of the target's own scroll container, falling back to the document. An app shell that scrolls inside `main` (`h-svh` + `overflow-auto`, brickshop-manager's `MainLayout`) leaves the document no scroll room, so a bar such as `TransactionDocumentShell`'s `td-next-step-bar` was reported as stealing the tap of any control under it at scroll 0 (a locked Cost cell's 44px lock button on a short phone order). A bar over a target already scrolled to the end, or a top-pinned bar, still fails.
- **Added (gallery):** `transaction-document` gains a `?variant=locked-start` document (one long, locked ledger line above a "Start picking" primary), swept by `check:viewports`.
- **Consumer:** none required. Remove `known-failing` entries for `tapOverlap` that name a sticky bar over a control in a `main`-scrolling shell.
- **Breaking:** no (a check that no longer false-fails; no shell markup changed).

## v0.86.1

- **Fixed (`HeadingRow`, so `PageHeader` and `NestedPageHeading`; `TransactionDocumentShell`):** a long unbreakable title is no longer squeezed below its longest word by a wide actions cluster. From `@xl` the row wraps and the title block floors at its min-content and takes the space the actions leave (`@xl:min-w-min @xl:flex-1 @xl:basis-0`), so the cluster drops beneath the title, right-aligned (`@xl:ml-auto`), when even the longest word no longer fits beside it; a long multi-word title still wraps at its spaces beside the cluster, and a short title with a wide cluster still renders side by side. `TransactionDocumentShell` makes each space-delimited word of a string title unbreakable from `@xl` (`@xl:whitespace-nowrap`), so its min-content is the whole word and not a hyphen segment of it (a word wider than the row overflows instead of breaking). `checkPageInvariants` `titleSqueeze` no longer fires on `TransactionDocumentShell` headers at `width1024`/`laptop14Window`/`width1280`. Gallery: `transaction-document` gains a `?variant=worst-title` document (40-character unbreakable title, three header actions) swept by `check:viewports`.
- **Consumer:** none required. Remove `known-failing` entries for `titleSqueeze` on `HeadingRow` pages.
- **Breaking:** no (class change only; a header whose title and cluster do not fit side by side now wraps the cluster instead of squeezing the title).

## v0.86.0

- **Added (`checkPageInvariants`, `bareCanvas`):** on a card-stack page body (`data-page-body="stack"`) a table, list (`ul`/`ol`/`dl`) or text block (`p`) outside every raised surface fails. Raised cards now carry `data-surface="raised"` (`SectionCard`, `SurfaceFrame`, `StatTileRow`, the `detail-overview` rail and summary card). `data-bare-exempt` on the block or an ancestor opts out; toolbars, tab strips, navs and dialogs are never flagged. Outermost offender, capped at five. `InvariantCode` gains `"bareCanvas"`.
- **Changed:** `transaction-document` marks its progress strip `data-bare-exempt` (header status line, bare by design).
- **Consumer:** run `checkPageInvariants` on your pages; wrap flagged content in `SectionCard`, or record a `knownGaps: { bareCanvas: "<ticket>" }` entry.
- **Breaking:** no (a new check; pages that sat bare now report a failure in consumer audits).

## v0.85.1

- **Fixed (`SettingsPageShell`):** the tab strip is wrapped in `ScrollCue` (`w-max` list on the page canvas), so a strip wider than its column scrolls sideways with the edge fade instead of clipping; `checkPageInvariants` `scrollCue`/`textClip` no longer fire on it. No other archetype shell renders a bare `TabsList`.
- **Consumer:** none required. Remove `known-failing` entries for the tab strip of a `SettingsPageShell` page.
- **Breaking:** no.

## v0.85.0

- **Changed (`checkPageInvariants`, `duplicateFact`):** the tally is narrowed to figures used as values. A figure counts only when it is the element's whole own text (an optional leading `+`/`±` allowed), so a rate inside label prose (`Erlöse 19 % USt`) or a figure with a trailing qualifier in the same node (`7,3 % v. GL`) is no longer tallied. Zero values (`0 €`, `0,00 €`, `0,0 %`, `−0`, either locale) are never counted. Figures inside data-grid cells (`td`, `[role=gridcell]`, `[role=cell]`, a table's total row included) are never counted. Outside grids the check is unchanged: one non-zero figure rendered as a value three times still fails, and `data-fact-exempt` remains the opt-out for intended restatement surfaces outside grids. `docs/STYLE.md` rubric rewritten.
- **Evidence:** `invariants.test.ts` adds cases for 30 label-embedded rates passing, zero x5/x20 in every spelling passing with `0,5 %` x3 still failing, equal cells across a `table` and an ARIA grid passing, and a rail + stat strip + summary line still failing. Every earlier `duplicateFact` case is unchanged.
- **Consumer:** none required. `duplicateFact` known-gap or known-failing entries that covered grids, label columns or zero values may stop reproducing; remove them.
- **Breaking:** no (the check only gets looser, inside grids, in labels and for zeros).

## v0.84.4

- **Added (`checkPageInvariants`, `duplicateFact`):** a `data-fact-exempt` marker on an element or an ancestor leaves its figures out of the `duplicateFact` tally — a per-call-site opt-out for an intended restatement, mirroring `nestedOverflow`'s `data-scroll-region`. Unmarked figures are counted as before; the check is not loosened.
- **Changed (`check:viewports`):** the `detail-overview` demo marks its nested `PageFrame` copy and the `print-statement` demo marks its seasonal fixture table; both `duplicateFact` page gaps are removed.
- **Consumer:** none.
- **Breaking:** no.

## v0.84.3

- **Changed (`transaction-document`):** the document title is capped at two lines. `TransactionDocumentShell` wraps it in a `line-clamp-2` span (`data-slot="td-title"`) carrying the full string as its `title` tooltip; the full text stays in the DOM. The contract's "never cut (it wraps)" promise is replaced with the 2-line rule `headingLines` enforces. `check:viewports` drops the `transaction-document` `headingLines` page gap.
- **Version bumps:** `transaction-document` contract 1.8 → 1.9, MANIFEST 1.10 → 1.11.
- **Consumer:** none.
- **Breaking:** no (a title longer than two lines now shows clamped).

## v0.84.2

- **Fixed (`NativeField`, `ToolbarBand`):** a joined `NativeField` now defaults its value track to `minmax(0,1fr)`, so a `type=number` input shrinks in any narrow auto-width host instead of overflowing at its 258px intrinsic width. `ToolbarBand` re-scopes the `minmax(max-content,1fr)` floor on its scroll row, so the band still keeps the value whole and scrolls; FilterSheet output is unchanged. New `check:joined-label` case (430px non-sheet host).
- **Consumer:** none.
- **Breaking:** no.

## v0.84.1

- **Fixed (`ScrollCue`, `ToolbarBand`):** the `ScrollCue` scroller and the `ToolbarBand` view-switch box are now `relative`. A static scroller is not the containing block of an absolute `.sr-only` descendant, so the import-wizard step strip's screen-reader state labels escaped the clip and widened the phone card (`scrollWidth` 487 in a 356px card). Every `ScrollCue` caller (`WizardStepper`, `PrintStatementShell`, `FigureTable`, both `ToolbarBand` strips) is fixed at the shared point.
- **Changed (`check:viewports`):** the `import-wizard` `textClip` page gap is removed; the `textClip` comment in `invariants.mjs` and `docs/STYLE.md` state the real cause. No check logic changes; the box-level scroller exemption stays closed.
- **Consumer:** none.
- **Breaking:** no.

## v0.84.0

- **Changed (`AppSidebar`, layout):** the `aboveNav` slot stays visible in the collapsed icon rail. Under `collapsible="icon"` the top row stacks once collapsed (brand mark above the slot, one icon-sized cell each, auto height) instead of hiding the slot, so a tenant/workspace switcher no longer vanishes while collapsed. The expanded row is unchanged (`h-12`, brand beside switcher, app name as screen-reader text). Without `aboveNav`, the app name becomes screen-reader text in the collapsed rail instead of `display:none`, so it stays in the accessibility tree. The `footer`, `collapsible` and `appName` JSDoc now name what hides in the collapsed rail (footer, group labels). ADR-0017 amended.
- **Evidence:** `Sidebar.test.tsx` pins the slot rendered without a hiding class in the collapsed rail and the stacked header classes; the gallery's `DemoSwitcher` gains a compact icon-rail variant (initial-letter trigger, popover opens to the right).
- **Consumer:** an `AppSidebar collapsible="icon"` with `aboveNav` must give its switcher a compact variant keyed off `group-data-[collapsible=icon]` (e.g. an `h-8 w-8` trigger with an `aria-label`); otherwise its full-width trigger is clipped to a 32px cell. The popover must still portal.
- **Breaking:** visual only, for icon-rail consumers with `aboveNav`.

## v0.83.0

- **Added (`grouped-list`):** a page-level detail slot. `GroupedListShell` takes `list-with-detail`'s detail props (`selectedRowId`, `detail`, `detailTitle`, `detailActions`, `onDetailClose`, `onBeforeDetailClose`) and renders one detail overlay for the selected row, opened from whichever `GroupedListSection` holds it (row ids must be unique across sections). It is the list-with-detail overlay on every width — no in-flow pane. Without `detail` the shell renders unchanged. The overlay is owned by the shell, not a section: it stays open (with its state) while the selected row moves between sections or a refetch empties the stack. New exported type `GroupedListDetailProps`. The gallery's work-queue variant opens an order's detail on row click.
- **Changed (`list-with-detail`, internal):** the detail overlay (sheet, header bar, close guard, dev overflow warning) moves out of `ListWithDetailBody` into `list-with-detail/DetailOverlay.tsx`, shared with grouped-list. No behaviour change.
- **Evidence:** `GroupedListSection.test.tsx` pins one overlay per page, a row click in any section, state kept across a section move and a loading refetch, `onDetailClose` on Esc, and identical markup without `detail`; `check:viewports` clicks rows in two work-queue groups at the device triad (one overlay, full-screen on phone, side overlay from `sm` up, Esc closes).
- **Version bumps:** `grouped-list` contract 4.6 → 4.7, MANIFEST 4.7 → 4.8.
- **Consumer:** a grouped page that needs a detail (behandlungskompass `/praxis/offene-leistungen`) bumps `design-baseline`, passes `selectedRowId` + `detail` to the shell and `onRowSelect` to its sections (or `WorkQueueGroups`).
- **Breaking:** no.

## v0.82.0

- **Changed (`settings-table`):** the split-pane edit dialog is a shell-owned slot. `SettingsTableShell` / `SettingsTableBody` take `editDialog` and render it exactly while no `editPane` is visible (always when there is no pane; with a pane, only while the body's container is under `@4xl`, 896px). The shell reads the pane's own container-query state back on resize, so pane and dialog cannot disagree; a body with no box (a hidden tab) keeps its last answer. In a ~780px column on a wide viewport the pane is absent and a row click opens the dialog; in a wide column the pane shows and no dialog opens.
- **Removed (`settings-table`):** `useEditPaneNarrow` and `SETTINGS_TABLE_EDIT_PANE_MIN_WIDTH` (v0.52.0). No consumer imports them.
- **Changed (shared `hideBelowClass`):** `hideBelow` tiers key on the table's own container, not the viewport: `md` → `hidden @4xl:table-cell` (896px), `2xl` → `hidden @6xl:table-cell` (1152px), the tiers `SettingsTableShell` already used. `list-with-detail`'s table body gains a `@container` wrapper; settings-table's table region is now its own container (beside an open pane the table is half the body). Those two table bodies are the only callers of `hideBelowClass` in `src/` — matrix-grid never called it (the v0.52.0 entry naming it was wrong) and has no `hideBelow` columns. Inside `AppShell` a `2xl` provenance column now hides on a 1440–1536px viewport whose table is under 1152px, and an `md` column hides in tables under 896px.
- **Evidence:** `SettingsTableShell.test.tsx` pins the dialog/pane switch (narrow, wide, resize, hidden tab, no pane) and the classes; `check:viewports` clicks a row in the full and ~780px columns and asserts the `hideBelow: "md"` column against the measured table width on both table shells.
- **Version bumps:** `settings-table` contract 3.5 → 3.6, MANIFEST 3.10 → 3.11; `list-with-detail` contract 4.9 → 4.10, MANIFEST 4.13 → 4.14.
- **Consumer:** a split-pane page that opened its dialog from `useEditPaneNarrow` (or `useIsMobile`) passes the dialog as `editDialog`, `open` driven by the same selection as the pane, and drops its own width check. Re-baseline pixel snapshots of list pages whose `hideBelow` columns change visibility. A direct caller of the exported `hideBelowClass` needs a `@container` ancestor around its table (the archetype table bodies bring their own); without one the column resolves against the nearest outer container (`AppShell`'s `main`) or never shows.
- **Breaking:** yes for importers of the removed hook (none known); otherwise visual threshold change only.

## v0.81.0

- **Added (`transaction-document`):** optional `LedgerRow.media?: ReactNode` — a small image identifying the line, rendered in a 40px box before the row's label and `detail`; an `img` inside is fitted to the box. A row without it renders as before.
- **Version bumps:** `transaction-document` contract 1.7 → 1.8, MANIFEST 1.9 → 1.10.
- **Consumer:** none required; to show thumbnails, bump `design-baseline` and pass your own image element as `media`.
- **Breaking:** no.

## v0.80.0

- **Changed (invariants, `checkPageInvariants`):** `textClip`'s nested-holder path (v0.76.0) no longer counts a clipping box just because *any* descendant holds text. A nested holder counts only when it is visible (`aria-hidden`, `inert`, hidden and zero-clipped holders never count) and a painted line of its text (`Range` rects of its own text nodes) straddles the box's right edge by more than 1px. Text wholly past the edge (a translated carousel slide, an off-canvas drawer) or painted nowhere (a collapsed panel) is hidden on purpose. Painted lines are first cut by the `hidden`/`clip` boxes between the holder and the box, so text an inner box already truncates is not reported on the outer one; an `absolute`/`fixed` element follows its containing-block chain (`offsetParent`), so a box that does not clip it never reports it. The direct own-text path, the ellipsis exemption and the jsdom shorthand fallback are unchanged. Inner `auto`/`scroll` boxes deliberately do not cut: the `import-wizard` scroller card stays the per-page gap v0.77.0 settled.
- **Evidence:** `invariants.test.ts` pins the translated slide, off-canvas drawer, collapsed panel, hidden-descendant and inner-truncation shapes (no finding) and their partly-cut counterparts plus `<button class="overflow-hidden"><span>` (finding). `check:viewports` findings are identical before and after (155/155).
- **Consumer:** none required; bump `design-baseline`. A `textClip` known gap held for one of these shapes can be dropped.
- **Breaking:** no.

## v0.79.0

- **Removed (the deprecated flat `ReactNode` form of page-header actions):** `PageFrame`'s `actions` slot (and every shell built on it, including `list-with-detail`'s `detailActions`) takes the typed `{ primary, secondary, menu, renderLink }` form **only**. Passing a rendered node — `actions={<Button …/>}` or a fragment — now fails typecheck (`ReactElement` has no overlap with `HeaderActions`) and no longer renders. The `@deprecated` `LegacyHeaderActions` alias and the `isHeaderActions` discriminator are deleted from `design-baseline/layout`; `PageFrameProps.actions` and `ListWithDetailShell`/`ListWithDetailBody` `detailActions` are now typed `HeaderActions`. This closes the hole v0.31.0's deprecation was tracking: the hierarchy contract (≤ 1 primary + 2 secondary inline, the rest in one `⋯` menu, `destructive` only in that menu) no longer has a node-form bypass on any path — page, nested or host-titled. It was shipped only after the ticket's precondition held: all three baseline consumers (controlling-app, hk-crm, brickshop-manager) were verified on their truth refs to pass the typed form, so the removal retires a form nobody consumes (the same class the overline-typed tone retirement shipped as a minor). `PageHeader`'s own `actions` (component-level, not the frame slot) stays `ReactNode`; the section-level `actions` of `SectionHeading` / `SectionCard` / `GroupedListSection` / `DetailSection` and the separate `bulkActions` / `rowActions` props are unchanged.
- **Changed (`settings-table` shell):** the shell no longer composes its free-form `bulkActions` node plus the `onAddNew` button into the header `actions` — that composition was the node form this bump removes. The create action now lands as a **typed `primary`** in the header `actions` (the shell maps `onAddNew` to one; a consumer `primary` demotes to `secondary` with it, and the consumer's `menu` / `renderLink` pass through untouched — the same merge shape `StructureBuilderShell` uses for its Save action), per ADR-0008's slot map (the one primary action, create included). Only the free-form bulk-write node — which carries no header hierarchy (a `SegmentedControl` + inputs in the fleet) — rides the band's right cluster via the frame's internal `trailing` slot, the same home the frameless body's flush band already gave it, with the `count` caption reading "{n} selected" beside it while a row is selected. No shell prop changed: `onAddNew` / `addNewLabel` / `bulkActions` / `onBulkDelete` are passed exactly as before. The layout move (bulk node header-to-band) is intended and changes the settings-table pixel baselines at the triad.
- **Internal:** `PageFrame` takes a `trailing` band slot — shell-composed only, deliberately **not** in `PageShellFrameProps` (and not in `PAGE_SHELL_FRAME_KEYS`), so no full-frame shell consumer can route a free-form node into the page band and no page call site sees the prop. It forwards to `ToolbarBand.trailing`, which already rendered it for the standalone bands (the body's flush band and list-with-detail's bulk band).
- **Version bumps:** `settings-table` contract 3.4 → 3.5 (MANIFEST 3.9 → 3.10), `list-with-detail` contract 4.8 → 4.9 (MANIFEST 4.12 → 4.13; `detailActions` typed-only), `structure-builder` 1.1 → 1.2 — each minor in both counters (a tightening of an allowed variation with the deprecated form already verified consumer-free). `docs/PLACEMENT.md` 2.3 → 2.4: the `actions` row names the typed form only, names the settings-table create action as its typed `primary`, and gives the free-form bulk node the internal band `trailing` home.
- **Docs:** `docs/PACKAGE.md` migration table gains the two rows for this bump (the typed-form move and the settings-table create/bulk routing).
- **Consumer:** none required — all three baseline consumers were verified clean on their truth refs before this shipped (the `remove-pageframe-flat-actions-node-form` precondition). A consumer that passed a rendered node as `actions` / `detailActions` moves it to `{ primary, secondary, menu }`: one primary, at most two secondary, the rest — and any `destructive` — in `menu`; the cap and the menu rule already applied to the typed form, so only the shape changes. Bump `design-baseline` to `0.79.0` and regenerate the settings-table screenshot baselines.
- **Breaking:** yes — passing a rendered node as page-header `actions` / `detailActions` now fails typecheck instead of rendering, the form v0.31.0 marked `@deprecated` for removal in a later breaking bump. No shipped consumer is affected (precondition verified); any consumer that still passes the node form migrates it to the typed shape (see the migration table).

## v0.78.0

- **Changed (invariants, `checkPageInvariants`):** `zeroClipped()` — the gate that keeps a zero-clipped `.sr-only` label out of every `visible()`-gated check (`clipped`, `headingLines`, `tapTargets`, `figureTable`) — now parses the legacy `clip: rect(…)` form **unit-agnostically**: each of the four coordinates matches `0` with or without a unit (bare `rect(0,0,0,0)` or `rect(0px, 0px, 0px, 0px)`, any spacing or case), read by regex instead of `parseFloat` on a clip value. The old pattern (`/rect\(0[^,]+, …/`) required at least one character after every `0` (a unit), which held in Chrome and jsdom only because both re-serialize a bare `rect(0,0,0,0)` as `rect(0px, 0px, 0px, 0px)` — a fragile unit assumption that a non-normalizing engine would break (`ticket invariants-zero-clipped-inset-units`). The unit-aware `inset(…)` parse that shipped in v0.65.0 (`%` as given, `px` measured against the element's own box, any other unit as no cut) is unchanged.
- **Evidence:** `invariants.test.ts` pins the sr-only cases the ticket names: `clip:rect(0px, 0px, 0px, 0px)` (explicit-unit form) and bare `clip:rect(0,0,0,0)` both stay zero-clipped alongside `clip-path:inset(50%)`, and a still-visible clipped-text control still fails the check. Because jsdom re-serializes a bare `rect(0,0,0,0)` to the `0px` form in the computed style, the bare case serves the raw string through a stubbed `getComputedStyle` (awaited inside the stubbed window, with an assertion that the stub was actually read) — verified to fail against the pre-fix parse and pass against this one. The px-inset test gains the ticket's exact values — `inset(50px 0 50px 0)` on a 300×200 box (visible, still checked) and `inset(50px 0)` on a 300×100 box (collapsed, hidden) — alongside the existing `inset(0 0 120px 0)` and `inset(100px 0)` cases. `npx tsc --noEmit` and `npm test` pass (1211 tests, jsdom unit surface).
- **Consumer:** none required; bump `design-baseline`. No API, code, or message-shape change; no page effect in real browsers (Chrome serializes `clip` as `0px` either way) — the parse is robust where the engine does not.
- **Breaking:** no.

## v0.77.0

- **Changed (transaction-document):** the next-step panel's "Running alongside" side-effect line now **wraps within the panel** on a phone instead of overflowing the card's `overflow-hidden` clip — the `SideEffects` items in `TransactionDocumentShell` (the shipped primitive, transaction-document v1.9) clamp each item to the panel width (`max-w-full`) and let its label span shrink (`min-w-0`), with the state icon `shrink-0`. This closes the v0.76.0 `textClip` phone finding on all three `transaction-document` phone variants (default, Sales order, Shipped no scan): the ~37px of cut-off side-effect text on a 390px phone is gone, the line is fully readable at 390px, and the `check:viewports` page gap (`textClip` on `transaction-document`) is removed so the check re-asserts. Desktop (laptop14 and wider) is unchanged: the panel's content box there is far wider than the one-line items, so each stays on one line at identical geometry — the pinned pixel baselines for the shipped variants do not move.
- **Settled (invariants, `checkPageInvariants`):** the `textClip` scroller-card case from v0.76.0 is closed as **per-page settlement is the final home** (case 2b, ticket `invariants-textclip-phone-demos`). The `invariants.mjs` textClip check is unchanged — no scroller-aware box-level exemption is added, because a box clipping its own text while coincidentally holding a wide `data-scroll-region` scroller would be wrongly exempted, and the verified probe geometry (import-wizard phone card: card `scrollWidth` 487px in a 356px box, the marked scroller's border box at right 357px INSIDE the card's 374px edge) shows the marker/box relationship cannot discriminate the two at box level. The `check:viewports` `PAGE_GAPS` entry for the `import-wizard` phone step strip is now the **recording** of that settlement (commented as the final settlement; it is not a candidate for a check change), and the `invariants.mjs` textClip block comment records the closure so a later branch does not re-try the box-level exemption. The sibling page gap for the `transaction-document` panel is removed with the layout fix above.
- **Evidence:** the transaction-document phone panel's side-effect line renders its full text at the 390px phone width in the `check:viewports` contact sheet on every demo that carries a failed side effect; `check:viewports` passes 155/155 with only the warnings the settlement leaves (the `headingLines` gap on `transaction-document`, owned by ticket `transaction-document-title-vs-heading-lines`, and the `textClip` known gap on the `import-wizard` phone demo, now the closed per-page settlement). `npm test` passes unmodified — including the `textClip` unit test that pins the import-wizard-shape report (a clipping box whose text sits in a marked scroller still reports), which is the control proving the check keeps reporting genuine clips and the settled case.
- **Consumer:** bump `design-baseline` to get the wrapping side-effect line; no API change, no message-shape change. A consumer whose `TransactionDocumentShell` next-step panel clipped a long side-effect line on a phone now sees it wrap; a consumer asserting on the exact one-line rendering of that line on a phone must assert the wrapped rendering.
- **Breaking:** no.

## v0.76.0

- **Changed (invariants):** the two text-geometry checks in `checkPageInvariants` (exported `design-baseline/testing/invariants`) get the scoping the gate reviews flagged twice:
  - `textClip` now reaches the **nested text holder**: a box that clips horizontally (`overflow-x: hidden|clip`, wider than its box, no `text-overflow: ellipsis`) is the offender when its text sits in a nested element that does not clip itself — the common shape `<button class="overflow-hidden"><span>label</span>`: the clipping button has no direct text node and the span does not clip, so the cut-off label was invisible to the check before. A box that clips text INSIDE a `data-scroll-region` horizontal scroller is NOT exempted by the check itself: the DOM geometry is ambiguous (the scroller's border box can sit inside the clipping box while the box reports the scroller's overflow as its own `scrollWidth` — verified on the `import-wizard` phone demo in real Chrome), so the scroller-card vs genuine-clip distinction is settled **per page** — the donor demos carry the two known cases as page-scoped known gaps in `check:viewports`'s `PAGE_GAPS` (`transaction-document` and `import-wizard`, ticket `invariants-textclip-phone-demos`) while the code reports the raw clip. The outermost-offender dedupe and the five-offender cap are unchanged.
  - `textOverlap` intersects the text's painted **line fragments per line**, not the element's `getClientRects` box: a `Range` is built per own text node (`document.createRange()` — a detached `createRange` call throws in real Chrome, so it is invoked on `document`) and its `getClientRects()` (the painted line boxes) is used where real layout exists. This corrects the block-holder case — a wrapping `p`/`td`/`div`'s element `getClientRects` is a single BORDER box, whose multi-line bounds intersected any neighbour sitting inside them even when the glyph lines do not touch; a neighbour now clears a wrapping title's own lines (and the gaps between them). For INLINE holders this is a quiet geometry change: the element's `getClientRects` is the PADDING box (padding included) while Range rects are the GLYPH boxes — fragments are now slightly tighter on padded inline text. The clipping to overflow-hiding/scrolling ancestors is unchanged, the empty-clipped ⇒ empty-fragments invariant (hidden text never overlaps) is unchanged, and the border box still stands in where no Range geometry exists (jsdom unit surface).
- **Consumer:** none required; bump `design-baseline`. No code or message shape changed. Effect on pages: a nested-clip shape that was missed is now reported, and a wrapping block holder with a neighbour inside its border box but clear of its painted lines is no longer falsely reported. Donor `check:viewports` results are identical to the previous version except the new page-scoped known-gap warnings (`textClip` on the `transaction-document` phone next-step panels — genuinely cut-off text, and on the `import-wizard` phone step strip — an intended `data-scroll-region` scroller; both settled per page in ticket `invariants-textclip-phone-demos`).
- **Breaking:** no API break.

## v0.75.0

- **Changed (invariants):** `checkPageInvariants` (exported `design-baseline/testing/invariants`) caps the per-element failure reports in `measure` — every code that reports one line per offender now reports at most **five outermost** offenders, the same pattern `clipped` and `nestedOverflow` already carried:
  - `textClip` — a clipped element contained by an already-reported clipped element is not listed separately, and past five offenders the report stops at five.
  - `textOverlap` — each box appears in **at most one** reported pair (either role), so an element reported as the `a` of one pair is not reported again as the `b` of a later one; at most five pairs are reported, and the pair scan ends as soon as the five are found (later checks in the same pass still run).
  - Audit cap for the other per-element codes that had no cap: `headingLines`, `titleSqueeze`, `figureTable` and `tableColumn` each report at most five offenders; `scrollCue` reports the outermost uncued scrollers only (a nested scroller inside an already-reported one is not listed separately), at most five. Codes that already carried the cap (`overflow`/`clipped`/`nestedOverflow` at 5 outermost, `duplicateFact` at 5 tokens, `tapTargets`/`tapOverlap` at 6/4 items plus an ellipsis) and the one-line codes (`column`, `fullBleed`, `toolbarRows`, `phoneToolbar`, `phoneNav`) are unchanged.
  - The O(n²) `textOverlap` pair scan keeps its box-level early-exit (`boxesMeet`) but gains no spatial index: measured in real Chrome (laptop14), `measure` takes 8–12 ms end to end with 2 000 visible text boxes in the worst-case layout (every pair meeting at box level), so a thousands-of-cells matrix adds no measurable time to a consumer's Playwright suite per checked width.
- **Consumer:** none required; bump `design-baseline`. Failure output is identical on pages with fewer than six offenders per code (same codes, same messages, same order); on pages with more, the report now stops at five outermost offenders instead of one line per offender — any consumer asserting on the COUNT of `textClip`/`textOverlap` lines of a broken page must expect at most five.
- **Breaking:** no API break; report volume is upper-bounded at five offenders per code on broken pages only, and the set of codes is unchanged.

## v0.74.0

- **Changed (pinned image):** the screenshot-rendering image and the exact Playwright pin move from `1.63.0` to `1.65.1`. `PLAYWRIGHT_VERSION` is now `1.65.1`, `PLAYWRIGHT_IMAGE` is re-pinned to `mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc…` (index digest, re-resolved with `docker buildx imagetools inspect`), and the CI `screenshots` job image moves with it. `@playwright/test` and `playwright-core` are pinned to `1.65.1` exactly, so `assertInPlaywrightImage` keeps passing against the new image. The donor's `tests/screenshots/` baselines were re-captured in the pinned `v1.65.1-noble` image and the comparison pass is clean — the donor's pixels are unchanged between the two image versions, so no baseline file changed.
- **Consumer:** bump `design-baseline` **and** Playwright together in the same change: `npm install --save-dev --save-exact @playwright/test@1.65.1` (and matching `playwright-core` if pinned directly) — a consumer that bumps only one side has `assertInPlaywrightImage` throw (installed version ≠ `PLAYWRIGHT_VERSION`) until the other side catches up, and running the old image with 1.65.1 browsers (or vice versa) is exactly the baseline-rot scenario the pin guards. Then re-run `npx design-baseline-playwright playwright test --update-snapshots` and review the PNG diff — on the donor the 1.63.0→1.65.1 re-capture was byte-identical, so a clean comparison is the expected outcome; a diff in a consumer means its own app renders something the new Chromium draws differently (fonts/antialiasing or a real layout change) and it re-baselines the intended parts.
- **Breaking:** no. The pin contract is unchanged (same exports, same throw conditions); the shipped image and its Playwright version move together, and re-baselining is the documented consumer step, not an API break.

## v0.73.0

- **Changed (invariants):** `checkPageInvariants` (exported `design-baseline/testing/invariants`, used by the donor's `check:viewports` and every consumer's Playwright suite) adds a code, in the stable `<code>: <message>` pattern so `options.knownGaps` downgrades it:
  - `titleSqueeze` — the page title squeezed narrow of its longest unbreakable word (`titleSqueeze: <h1 …> squeezed to 162px, longest word 224px ("SO-2025-00417") — wraps mid-token`). The header actions row (`HeadingRow`'s shared classes, capped at 60% of a side-by-side row) crowds the title block past the width its words need and the browser breaks a token mid-token. A squeezed title **re-wraps**, so the element box alone and the text's own `scrollWidth`/`getClientRects` never see the break — the check measures each title word's **natural width** with a hidden probe at the heading's own font (family/size/weight/style/stretch/letter-spacing, `text-transform` applied; 2px sub-pixel tolerance) and fails when the longest word outgrows the heading's content box. Guarded exactly on `HeadingRow`'s stable `data-slot="heading-row-title"` marker — the `h1` rung (`PageHeader`, every shell through `PageFrame`) and the `NestedPageHeading` `h2` rung: one check, every heading row, no per-page assertion, and a coverage scope that a scale change cannot silently narrow. Other headings (section headings, detail-panel titles) are not guarded — they legitimately narrow and wrap at word boundaries. **Non-mobile only** — a stacked row gives the title the full width, so there is nothing to squeeze. The `InvariantCode` union gains the member.
  - `HeadingRow`'s title/badges row gains a stable `data-slot="heading-row-title"` marker (same slot-marker treatment as the heading subtitle).
- **Evidence:** with the regression reintroduced (the actions wrapper's cap dropped so the cluster claims the row), `check:viewports` fails `detail-overview @ sweep 1024` and `detail-overview @ sweep 1133` — at 1133 the titleSqueeze is the **only** new finding on the label, the sibling invariants (`overflow`, `clipped`, `textOverlap`, …) pass there, proving the gap this check covers. On the current code `check:viewports` passes 155/155 with no page newly failing at any triad device or sweep width (the donor demos' titles keep their width at every checked width — a consumer with a longer title and a wide actions cluster in the same narrow band will see the finding, which is the intended behaviour).
- **Consumer:** bump `design-baseline`. The new code can fail a consumer's Playwright suite at non-mobile widths: a page whose title is narrower than its longest word (a wide actions cluster crowding the title in the 1024–1512 band) now returns its own coded failure; where the narrow width is intentional (a custom, deliberately compressed header), add the code to `knownGaps` with a ticket.
- **Breaking:** no API break; the `InvariantCode` type widens.

## v0.72.0

- **Changed (invariants):** `checkPageInvariants` (exported `design-baseline/testing/invariants`, used by the donor's `check:viewports` and every consumer's Playwright suite) adds a code, in the stable `<code>: <message>` pattern so `options.knownGaps` downgrades it:
  - `duplicateFact` — a formatted money or percent fact rendered **more than twice** in the main content region (`<main>`, or `<body>` when the page has none) is reported as `duplicateFact: "<token>" rendered N times in main`. This is the check the `archetype-gap-transaction-document` split-off promised: the same number in three places (a rail, a table column, a total row) is a layout smell, not content. It is a deliberately loose heuristic — only tokens matching a formatted figure are counted: money (digits with optional thousands/decimal separator followed by a currency symbol `€ £ $ ¥` or a 3-letter ISO code) and percent (digits followed by `%`), so a bare number, an order ID, an address line or a tracking number are never matched (no false positives on the house formats; a fact written as a bare number is missed). Each element contributes only its **own** text (direct child text nodes), so a figure nested in a value (`<strong>` inside a label row) counts once per rendered surface, and a `.sr-only` figure under a visible parent is not read through it. Both locale forms — `1,234.50 €` and `1.234,50 €` — are matched, and the NBSP/figure-space a real `Intl` emits before the symbol or `%` is normalised to one space so the two spellings of the same fact agree; the symbol is read only after the figure, so the en-US prefix form `$1,234.50` is never matched. A legitimate label/value repeat (a column label and its total row) renders twice and passes; at most five findings are reported per run (one per offending token), with a count line for any further repeats. The shipped `transaction-document` demo passes — its ledger repeats at most twice (a column label and its total row), under the `> 2` threshold.
- **Consumer:** bump `design-baseline`. The new code can fail a consumer's Playwright suite: a money or percent figure the consumer renders three times in `main` (the brickshop-manager `StandaloneOrderDetailView` rail threads `formatCurrency` into three sections) now returns its own coded failure; a percent fact is any `digits %` string, so a VAT rate repeated on three ledger lines (`19 %`) fires too — expected on statements, worth `knownGaps` + a ticket anywhere the repeat is intentional. If the repeat is intentional, the consumer adds the code to `knownGaps` with a ticket.
- **Breaking:** no API break; the new invariant code can fail a consumer suite (see Consumer). The `InvariantCode` type widens.

## v0.71.1

- **Fixed (`HeadingRow` actions overlapping the title):** the shared header actions wrapper (`HEADING_ROW_CLASSES.actions`, every `PageHeader`/`NestedPageHeading` and so every `PageFrame` archetype) carried `min-w-0`, so between the row's `@xl` (576px) and `@3xl` (768px) container widths it shrank below its widest action. A `whitespace-nowrap` button wider than the wrapper then overflowed **left** under `@xl:justify-end` and painted over the title — `transaction-document` at a 1024px window (672px row): the 173px "Print packing slip" button sat in a 132px wrapper and covered the title's first line by 22px (`textOverlap`). The wrapper drops `min-w-0`, so its floor is its widest single action (min-width beats the `@xl:max-w-[60%]` cap) and the `min-w-0` title block absorbs the squeeze. Unchanged from a 768px row up (`@3xl:shrink-0` already held the cluster) and when stacked; the `check:viewports` sweep gap `transaction-document@1024:textOverlap` is removed.
- **Consumer:** none required; bump `design-baseline` to pick it up. A header whose widest action exceeds 60% of a 576–767px row now keeps the action whole and narrows the title instead of overlapping it.
- **Breaking:** no.

## v0.71.0

- **Changed (invariants):** `checkPageInvariants` (exported `design-baseline/testing/invariants`, used by the donor's `check:viewports` and every consumer's Playwright suite) adds four codes, each a stable `<code>: <message>` so `options.knownGaps` downgrades them:
  - `nestedOverflow` — a visible horizontal scroller (`overflow-x: auto|scroll`) whose content is wider than its box. The page scrolls inside `main`, so the viewport-edge checks never see a container that scrolls sideways on its own. An intended region (a wide table, matrix, code block) opts out with `data-scroll-region` on the scroller or an ancestor; the outermost offender is reported, as `clipped` is.
  - `textClip` — a text-bearing box clipped horizontally (`overflow-x: hidden|clip`) wider than it is. Intentional ellipsis (`text-overflow: ellipsis`, the `truncate` surface) and `pre`/`textarea`/`[role=dialog]` are exempt; a zero-clipped `.sr-only` label (`clip-path: inset(50%)`; a `px` inset is measured against the box, never read as a percent) is not cut-off text.
  - `headingLines` — a page `h1` that wraps onto a third line (content height past 2 line-heights). No archetype is exempt, `transaction-document`'s document column included.
  - `textOverlap` — two visible text boxes painted on top of each other. Intersects **painted** line fragments (`getClientRects` clipped to the element's overflow-hiding/scrolling ancestors — hidden or scrolled-off text never counts), not the element box, so a wrapping title's own lines never count as an overlap; ancestor/descendant pairs and **cross-layer** overlays are exempt — text in a dialog/tooltip/menu/popover or in `position: fixed|sticky` chrome (an `AppHeader`, a `BottomNav`, a sticky action bar) legitimately sits over page text, so a box is only checked against text in its own overlay layer (two elements inside the same bar still collide).
  - The `InvariantCode` union is now complete (it was missing `figureTable`, `tableColumn`, `scrollCue`).
- **Changed (`ScrollCue`):** the shared scroller `ScrollCue` (`archetypes/shared`) renders its inner scroller with the `data-scroll-region` marker, so the donor's tables, matrices, boards and steppers — which all render through it — are already opted out of `nestedOverflow`; no per-call-site marking.
- **Consumer:** bump `design-baseline`. The new codes can fail a consumer's Playwright suite: a consumer's own `overflow-x-auto` scroller that overflows at a checked width now fails `nestedOverflow` (mark the scroller or an ancestor `data-scroll-region` when the scroll is intended, or add the code to `knownGaps` with a ticket); a cut-off text, a 3-line `h1`, and two overlapping text boxes each return their own coded failure.
- **Breaking:** no API break; the new invariant codes can fail a consumer suite (see Consumer). The `InvariantCode` type widens.

## v0.70.0

- **Fixed (`analytics-dashboard` `DashboardAssignmentList` columns):** the edit-mode assignment list's column grid (`grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3`) keyed on the **viewport** width, but inside `AppShell` (256px sidebar) the page column is much narrower than the window, so the list stepped to 2/3 columns too early. This was the last viewport-keyed layout in the `analytics-dashboard` archetype, left by the `viewport-breakpoints-container-query-audit` sweep (v0.51.0), which converted the `DashboardGrid` (same class string) but not this sibling. The list now sits in its own `@container` wrapper and the steps are `grid-cols-1 … @4xl:grid-cols-2 @5xl:grid-cols-3` — the same thresholds the `DashboardGrid` sits at, so the two grids step together. No new prop (ADR-0004), no structural change.
- **Threshold change:** the list's column count now follows the *list's own box* (its `@container` wrapper — the card's content box, inside its padding), not the window's: 1 column under 896px, 2 from 896px, 3 from 1024px. The old viewport steps (`sm` 640px / `lg` 1024px of the window) over-split on a wide desktop window with a narrow column and under-split otherwise.
- **Evidence:** `check:viewports`' container-query layout cases now assert the list in edit mode with real Chrome, selected by its own `data-slot` box (the widget grid carries the same `@4xl`/`@5xl` classes, so a class selector would measure the grid): 1 column in the ~738px box inside the 1133px window's ~780px column, 3 columns in the ~1102px box at laptop14. The `data-slot` marker and the `@4xl`/`@5xl` steps are pinned in `container-query-pins.test.tsx`.
- **No triad render change:** at the device triad the outcome the pixel baselines hold is unchanged — phone stays single-column (viewport 390px was already 1 column), and on the two desktop devices the list (edit mode only; the default view is untouched) already showed 3 columns (viewport 1512/2560px was past the old `lg` 1024px window breakpoint), so no `screenshots:` baseline regeneration. What changes: a wide viewport over a narrow column no longer squeezes the list into 3 cramped columns, and a narrow window over a wide column no longer stacks it.
- **Scope note (criterion 2):** no layout `sm:`/`md:`/`lg:` viewport variant remains in `src/components/archetypes/analytics-dashboard/` (`DashboardTitleEditor`'s `md:text-[length:inherit]` is a text-size variant on the page header line, never a layout class, never inside the widget grid). The same `grid-cols`/`col-span`/`divide`/`flex-row`/`border-l`/`border-r` sweep across `src/components/` finds no other viewport-keyed **layout** class on a shipped archetype primitive: the only hits are the shadcn overlay primitives' footers (`dialog`/`sheet`/`alert-dialog` `sm:flex-row sm:justify-end`) and the two-months `calendar` — sheets are viewport-keyed by design (their width is their own, independent of any page column), and neither sits inside a page content column. No other ticket required.
- **Consumer:** none required; bump `design-baseline` to `0.70.0`.
- **Breaking:** no.

## v0.69.0

- **Added (`import-wizard` `WizardStep` per-step `hideNext`):** a `WizardStep` may carry `hideNext: true`. The `WizardPanel` footer — and `WizardShell`, which forwards `steps` to it — then renders no forward action (Next, or Commit on the last step) for that step while keeping Back, `onFirstBack` / `firstBackLabel` and the footer layout unchanged. The footer stays navigation with **one primary**: a step whose body already carries its own primary action (e.g. a side-rail "Strecke prüfen") sets `hideNext` so the footer never doubles it. The flag is per-step — no other step of the same wizard loses its forward action. A step without `hideNext` renders the footer exactly as before (`canProceed`, `busy` and labels unchanged). The stepper ignores the flag; only the panel footer reads it.
- **Docs:** `docs/archetypes/import-wizard.md` Layer 5 now states the footer holds Back plus at most one primary and documents the per-step `hideNext` contract (contract v2.5, MANIFEST 3.10).
- **Consumer:** optional; set `hideNext: true` on the `WizardStep` that owns its body primary, and bump `design-baseline` to `0.69.0`.
- **Breaking:** no.

## v0.68.1

- **Fixed (`ui/progress` a11y):** the wrapper destructured `value` for the Indicator's `translateX` transform but never passed it to `ProgressPrimitive.Root`, so every `<Progress value={40} />` rendered `data-state=indeterminate` with no `aria-valuenow` on the `role=progressbar` — screen readers announced no value. The `value` is now forwarded to the Root; the Indeterminate transform is untouched. The no-value form still renders indeterminate, unchanged.
- **Audit (acceptance criterion 3):** no other `src/components/ui/` wrapper destructures a Radix root prop without re-passing it (`DropdownMenuCheckboxItem` re-passes `checked` explicitly; the rest spread `...props`). No sibling fix required.
- **Consumer:** bump `design-baseline` to `0.68.1` and drop the explicit `aria-valuenow` workaround in behandlungskompass's `src/app/(portal)/portal/page.tsx` (it passed the value attribute by hand because the primitive swallowed it).
- **Breaking:** no.

## v0.68.0

- **Fixed (`analytics-dashboard` `DashboardPeriodPair` split):** the pair's month/YTD split (`grid-cols-1 … sm:grid-cols-2 sm:divide-x sm:divide-y-0`) keyed on the **viewport** width. Since v0.51.0 a `DashboardGrid` widget is a card in a container-query grid, so the real width of a pair is its card (full-width inside the page grid's column), not the viewport: on a wide desktop viewport a narrow pair card split into two squeezed columns, and on a narrow window a wide card stacked. The split now sits inside the primitive's own `@container` wrapper and the classes are `@4xl:grid-cols-2 @4xl:divide-x @4xl:divide-y-0` — container-query, following the `StatTileRow` / `DashboardGrid` steps, so the pair stacks when its *card* is under 896px regardless of window width, and splits when the card is at least that wide. The wrapper carries the card's gutter-cancel (`-mx-5 -my-4`) directly: a plain wrapper in between would have stopped that top margin from collapsing against the card body and grown every pair card by the body's 16px top gutter at every width. No new prop (ADR-0004), no structural change.
- **Threshold change:** the pair split fires at container width 896px instead of viewport 640px. Inside `AppShell`, a pair card is full-width: at the 1133px laptop window (~742px column) the pair now stacks (viewport 1133px said two columns); on the wide desk column it splits as before.
- **Evidence:** `check:viewports`' container-query layout case now asserts, in real Chrome, the pair split (1 col in the ~742px card @ the 1133px window, 2 cols @ laptop14 where the card is ~1104px). Pinned in `DashboardPeriodPair.test.tsx` and `container-query-pins.test.tsx`.
- **Scope note (criterion 3, viewport-keyed primitives rendered inside the container-query grid):** the grep of `src/components/archetypes/analytics-dashboard/` finds two other viewport variants, each out of scope — `DashboardAssignmentList`'s `sm:grid-cols-2 lg:grid-cols-3` renders as a canvas-level card beside (not inside) the `DashboardGrid`, so it is tracked by its own split-off ticket ([[dashboard-assignment-list-container-query]]; the parent audit [[viewport-breakpoints-container-query-audit]] split it exactly this way, same as `crud-dialog-body-two-column-container-query` shipped in v0.67.0), and `DashboardTitleEditor`'s `md:text-[length:inherit]` is a text-size variant on the page header line, not a layout class, and that line is never inside the widget grid. With `DashboardPeriodPair` converted, no primitive rendered inside the container-query widget grid still keys its layout on a viewport breakpoint.
- **Consumer:** none required; bump `design-baseline` to `0.68.0`. A `DashboardPeriodPair` card narrower than 896px on a wide viewport now stacks its halves (the fix); at the device triad every pair card is already ≥ 896px, so the split outcome — and the 57 pixel baselines — are unchanged.
- **Breaking:** no.

## v0.67.0

- **Fixed (`crud-dialog` `two-column` layout):** the body's paired-field grid (`layout="two-column"`) previously keyed on the viewport breakpoint (`sm:grid-cols-2`). Because a crud-dialog has a fixed width (width presets `sm`/`md`/`lg`/`xl` via `CrudDialogSheet`) independent of the viewport, this meant a narrow dialog on a wide desktop viewport always showed two columns and a wide dialog on a narrow window could collapse to one — the opposite of what consumers expect. The body's padding box now carries `@container`, and the class is `@md:grid-cols-2` (container-query, content-width keyed). The loading skeleton — which shares the same `LAYOUT_CLASS["two-column"]` and `BODY_INSET` — collapses at the same content width. No new prop (ADR-0004), no structural change.
- **Consumer:** none required. Any `layout="two-column"` crud-dialog now collapses correctly when the dialog content is narrower than the `@md` container threshold (~448px), regardless of viewport width.
- **Breaking:** no.

## v0.66.4

- **Fixed (`ui/checkbox` indeterminate indicator):** a bulk-select header checkbox in the `indeterminate` state (some rows ticked) rendered the lucide `Check` icon — Radix mounts `CheckboxPrimitive.Indicator` for `indeterminate` as well as `true`, and the primitive drew `Check` unconditionally — so "2 of 25 selected" looked identical to "all selected". The root now carries `group`, and the two icons toggle off the root's `data-state`: `hidden group-data-[state=indeterminate]:block` on the new lucide `Minus`, `group-data-[state=indeterminate]:hidden` on the `Check`. The visible `checked` (check mark) and `unchecked` (empty box) outcomes are unchanged — the extra markup (a `group` token, the carried-but-hidden `Minus`, and the state-gated variant tokens) resolves to the same pixels — and no call site changes (both shipped bulk headers — `settings-table`'s `SettingsTableShell` and `list-with-detail`'s `TableBody` — already pass `"indeterminate"` and now read it correctly).
- **Added (test, `src/components/ui/checkbox.test.tsx`):** `checked={true}` (Check shown, Minus carried-but-hidden), `checked="indeterminate"` (Minus shown, Check hidden) and `checked={false}` (no indicator mounted). jsdom does not resolve Tailwind utilities, so a token is "shown" iff no standalone `hidden` hides it; the state-gated variants (`group-data-[state=indeterminate]:…`) are not resolved there and are asserted as the distinct mechanism that flips the indicators.
- **No donor baseline move:** the check→minus glyph is ~256 px in a 329k-px 390×844 frame — inside the `toHaveScreenshot` `maxDiffPixelRatio: 0.001` (~329 px) floor — so the `list-with-detail-bulk-summary` and `settings-table` baselines are byte-identical with or without the fix, and `screenshots:update` leaves `tests/screenshots/` untouched (verified: check-only and the full 57-shot suite pass on both source states). The fix is visible in the rendered gallery; the pixel gate is simply not sensitive at this glyph size.
- **Consumer:** none required; bump `design-baseline` to `0.66.4`. Any `checked="indeterminate"` checkbox (bulk-select headers and the like) now draws a dash instead of a check mark.
- **Breaking:** no.

## v0.66.3

- **Fixed (barrel, `listModules` in `.design-sync/modules.mjs`):** the bundled barrel no longer re-exports the donor's own `src/components/ui/*.test.tsx` files. `listModules` — the shared module list both `build-pkg.mjs` (the package barrel) and `scripts/design-sync-entry.test.mjs` (the drift guard) consume — filtered only `*.tsx`, so every ui test file (`button.test.tsx`, `calendar.test.tsx`, …) shipped in the published barrel and had to be hand-listed as an `@/components/ui/<x>.test` export in `.design-sync/typecheck-entry.ts`; adding a new `*.test.tsx` under `components/ui` broke `npm test` until that list was edited. The filter now drops `*.test.tsx`, and the 14 hand-listed test exports in `typecheck-entry.ts` are deleted (new test files need no entry).
- **Consumer:** none required; bump `design-baseline` to `0.66.3`. The barrel no longer re-exports the (meaningless out-of-package) `<ui-module>.test` specifiers — no consumer code can reference a non-existent test file, so nothing imports them.
- **Breaking:** no.

## v0.66.2

- **Fixed (package `files`):** the published tarball ships the methodology docs the shipped surface points at. `docs/STYLE.md` and `docs/PACKAGE.md` were referenced by `README.md` (the re-skin pointer and the four-line runbook) and by `scripts/lint-design.mjs` (whose header names `PACKAGE.md` as the home of the four-gate stack), yet they were absent from the `files` list, so a consumer following a failing `pnpm lint:design` into those files found them missing under `node_modules/design-baseline/docs/`. The `files` list now also ships the rest of the top-level doc set those two close over — `docs/ADOPTION-QUALITY.md`, `docs/TAXONOMY.md`, `docs/ARCHITECTURE.md`, `docs/RULES.md`, `docs/PROMOTION-RADAR.md`, `docs/PLUGIN-CONTRACT.md` — so no shipped doc, script, or source leaf points at a top-level `docs/<name>.md` the tarball does not ship. (Per-project docs a consumer authors locally, e.g. `docs/SURFACES.md`, are intentionally not donor files.)
- **Added (invariant 11, `verify:exports`):** `findDeadDocLinks` fails `npm test` when any shipped file (`README.md` or a file under the `files` scopes) references a top-level `docs/<name>.md` that exists in the donor repo but is outside every `files` scope — the dead-tarball-doc-link class this gap is, checked mechanically so the next `files` edit cannot silently drop a shipped doc again. Top-level only: a `docs/archetypes/<slug>.md` pointer is a sibling inside the always-shipped `docs/archetypes` dir and an `adr`/`backlog`/`superpowers` pointer is donor-internal tooling, so those are out of scope by construction.
- **Consumer:** none required; bump `design-baseline` to `0.66.2` and `docs/STYLE.md` / `docs/PACKAGE.md` (and their sibling methodology docs) are present under `node_modules/design-baseline/docs/`.
- **Breaking:** no.

## v0.66.1

- **Fixed (`SelectTrigger` content-fit overflow, `ui/select`):** a content-fit labelled trigger could grow wider than its container (no cap; the value column was floored at `max-content`), overflowing a phone card and widening the page. Its value column is now `minmax(0,1fr)` and the trigger is `w-fit max-w-full shrink-0`: label + widest option, never wider than its container (the value ellipsizes), never squeezed in a crowded band (the band still scrolls). Every `SelectTrigger` (base variant, labelled or not) now renders its value start-aligned (`text-start`), not centred.
- **Changed (scope):** content-fit applies only inside a `PageFrame` toolbar band. Outside a band a labelled trigger without a width class is `w-full` with no option ghosts (the `options` prop is ignored there). `SelectField`'s frame in a band is `shrink-0 max-w-full` (was `shrink-0` only with a width class). STYLE.md "Toolbar field labels" documents both rules.
- **Added (checks/demos):** `check:joined-label` gains a run on the new `content-fit-narrow` page-frame demo (a 360px container): band select capped and ellipsized, out-of-band labelled triggers fill their row with no ghosts, every value start-aligned, nothing overflows.
- **Consumer:** none required. A form/card `SelectTrigger label=… options=…` outside a band fills its row again — drop any width class added to work around the overflow; a labelled trigger in a hand-rolled toolbar row (not a `PageFrame` band) that went content-fit on v0.66.0 also fills its row again. A band select inside the app's own wrapper element needs `shrink-0` on that wrapper, or a crowded band squeezes it. Pixel baselines with a truncated or wrapped select value diff (value now start-aligned).
- **Breaking:** no.

## v0.66.0

- **Added (`SelectTrigger` content-fit mode, `ui/select`):** a labelled `SelectTrigger` with no width class is now **content-fit**: `w-fit` instead of the base `w-full`, so it no longer stretches across a toolbar band, and a new optional `options?: ReactNode[]` prop stacks every option label as invisible, `aria-hidden` text in the value's grid cell, so the trigger is as wide as label + its **widest** option and keeps that width when the selection changes. `SelectField` (`raw-select`, MANIFEST 1.3; contract unchanged) fills `options` from its own `options` (plus the placeholder) automatically. The fixed-box path (a width class or `fixedWidth`) is unchanged and renders no ghosts; unlabelled triggers are unchanged.
- **Added (lint):** `fixed-width-band-select` (`warn`) in `_adherence.json` — a fixed `w-*` / `size-*` on a labelled `<SelectTrigger label=…>` or an app's `<…Select label=…>` wrapper anywhere, or on a `<SelectField>` inside `toolbar={…}`. Opt-out for a deliberate fixed box: `// adherence-ok: fixed-width-band-select — <reason>`. Audit signal `band-select-fixed-width` (Axis C) mirrors it for the fleet scan.
- **Added (checks/demos):** `check:joined-label` gains six runs (plus: content-fit selects still fill the 430px filter-sheet row): every content-fit band select on the page-frame gallery route and the statement-with-filters, analytics-dashboard and matrix-grid demos carries option ghosts and shows its longest option whole at 1440px, and the new `content-fit-band` demo (`Jahr` with `2026 · A+B`, a bare `Struktur` trigger with `HGB §275 GKV`) keeps its width across a short-to-longest selection change. The matrix-grid, analytics-dashboard and statement-with-filters demos drop their guessed `w-*` widths and pass `options`; their pixel baselines move in the toolbar band only.
- **Consumer:** none required to keep working; a labelled `SelectTrigger` without a width class now hugs its content instead of filling its container. To adopt: drop the guessed `w-*` on band selects (the new lint rule lists them) and pass `options` to bare labelled triggers / labelled wrapper components. A content-fit trigger now contains every option label as hidden (`aria-hidden`, `invisible`) text: a consumer test doing `getByText(<option label>)` or matching the trigger's exact `textContent` sees the duplicate — scope it to the value (`getByRole("combobox")` + the selected text) or to the open listbox.
- **Breaking:** no (layout change only for an unsized labelled trigger, which used to fill its container).

## v0.65.1

- **Fixed:** a full-bleed (`matrix-grid`, `list-with-detail`, `kanban-board`, `calendar`, `statement-with-filters`) or document-column (`transaction-document`) shell rendered inside a `PageFrame` / `DashboardShell` body (frame or canvas stack) no longer marks the page column. `useFullBleedClass` / `useDocumentColumnClass` now also return `undefined` when `PageFrameContext` (hoisted into `layout/surface.ts`) is true, so only the outermost page shell sets the width mode (ADR-0007 §1). Before, a `MatrixGridShell` in a `DashboardShell` canvas dropped `--db-content-max` and the page jumped edge-to-edge.
- **Consumer:** none required; bump `design-baseline` to `0.65.1`. Page-root shells are unchanged.
- **Breaking:** no.

## v0.65.0

- **Added (`ui/checkbox-list-field`):** `CheckboxListField` — a labelled multi-pick list (`options` `{ value, label, badge?, disabled? }`, `value: string[]`, `onChange(string[])`, label/hint/error via the shared field frame) built on `Checkbox`, so it keeps the touch hit area. **Uncapped by default**: inside a `CrudDialogBody` (or any scrolling host) it grows and the host scrolls. Opt-in `scroll` applies the component's one fixed cap (`max-h-64`) for inline use. Gallery demo: 12 options in a `CrudDialogSheet` plus one inline capped list.
- **Audit:** new adoption-quality signal `checkbox-list-handrolled-capped` (a `max-h-<n>` / `max-h-[<n>rem|px]` + `overflow-y-auto` container wrapping `<Checkbox`); `crud-custom-scroll` widened to catch rem-step caps (`max-h-64`) inside a dialog, not only `max-h-Nvh`.
- **Consumer:** none required. A hand-rolled capped checkbox list (controlling-app consolidation "Mitglieder") bumps `design-baseline` and swaps to `<CheckboxListField>`.
- **Breaking:** no.

## v0.64.2

- **Fixed (`list-with-detail`, `ListWithDetailToolbar`):** the search no longer sits at its 14rem band floor when the band has room. The toolbar wrapper now grows (`grow`, basis auto), so `SearchInput` reaches its `max-w-sm` (384px) and a long placeholder shows in full; in a crowded band the floor holds and the band scrolls, unchanged. The kanban-board demo's toolbar wrapper got the same fix. `check:joined-label` asserts the 384px width at desk27 and laptop14.
- **Consumer:** none required; controlling-app search placeholders (e.g. `/workspace/consolidation`) stop clipping after a `design-baseline` bump to `0.64.2`.
- **Breaking:** no.

## v0.64.1

- **Added (`transaction-document` demo, no shipped-code change):** a realistic 2-line **warning-state** order case ("Shipped, no carrier scan") to the living demo — the consumer's `/orders/:id` shipped/no-scan shape: two ledger lines, `compactRowLocks` on with a locked column riding the ledger's header line (not a note row), and a warning next step whose single failed side effect renders inline with the shipment line. The case is not a strip option: it loads from the page hash (`#/a/transaction-document?variant=shipped`), and `check:viewports` navigates to it by URL. This is the shape the ledger **Total row fold is measured**: at the 1133×739 laptop window the Total row ends at **719px**, at most 739px. `check:viewports` now reports that fold for the case and fails if the Total row ends below the 739px fold (a post-loop guard fails the run if the 1133×739 window was never measured).
- **Why no shipped-code change (the ticket's two "costs" were already resolved):** the ticket opened on v0.54.0 flagging (1) a ~65px `LedgerTable` header row and (2) a padded `SideEffects` line. Both are already compact on `main`: the header row is `h-9`/`sm:h-6` (v0.54.0) and tightened to ~24px by the ADR-0017 compact density step (v0.59.0), and the `failedOnly` branch (v0.55.0) already renders the failed side effect inline with the shipment line. Measured at `main`, the only remaining cost was the demo's old title (a long marketing line, not the order number the consumer renders), which pushed the Total below the fold. The citation is the consumer itself: brickshop-manager's sales order page `/orders/:id` (`order/sales/SalesOrderDocument.tsx`) renders the shell with `title={order.order_number}` — a one-line order number, not a heading-sized marketing line — and its visual gate (`tests/visual/projects.ts`) imports the donor's `laptop14Window` (1133×739) and `widthSweep` from `design-baseline/testing/devices`. The demo now titles the page with the order number the same way.
- **No donor baseline move (acceptance criterion 2):** this entry changes no shipped file and no donor screenshot baseline. `git diff -- src/components/archetypes/` against the previous version is empty, and the demo's default (non-compact) view is byte-identical to v0.64.0 — the strip keeps its four options and the new case is reachable only from the page hash — so the `transaction-document` pixel baselines (`tests/screenshots/{phone,laptop14,desk27}/transaction-document.png`) do not move and the non-compact `LedgerTable` / `nextStep` rendering is byte-identical to v0.64.0.
- **Consumer:** none required; shipped `LedgerTable` / `nextStep` rendering is byte-identical to v0.64.0. A consumer chasing the laptop fold (brickshop-manager `/orders/:id`, shipped, no carrier scan) bumps `design-baseline` to `0.64.1` as the anchor and re-baselines its `laptop14Window` screenshot with `known-failing` cleared.
- **Breaking:** no.

## v0.64.0

- **Added (`list-with-detail`, contract v4.8, MANIFEST 4.12):** optional `onBeforeDetailClose?: () => boolean | Promise<boolean>`. The shell consults it before the detail overlay leaves its row — Esc, backdrop click, the close button, and a `detailStepping` previous/next step. `false` (or a rejected / `false`-resolving promise) keeps the overlay open on the same row with its draft intact and skips `onDetailClose`; `true` proceeds and `onDetailClose` fires once after the close. Further close/step attempts while an async guard is pending are ignored. The demo gains a "Close guard" panel (dirty notes draft, discard / keep-editing confirm).
- **Consumer:** none required; without the prop every close proceeds as before. A detail holding unsaved input (e.g. controlling-app Planung account sheet) bumps `design-baseline` and passes the guard.
- **Breaking:** none.

## v0.63.0

- **Added (`crud-dialog`, contract v3.11, MANIFEST 3.12):** `CrudDialogSheet` width step `"xl"` (54rem, ~860px) for a two-pane body: inputs beside a live result pane, stacked on mobile. Layer 2 keys a body with a live result pane to `"xl"` first, then tab count, then field count, so every body still resolves to exactly one step. The demo gains a "Two-pane" layout (inputs left, computed preview right, container query). Mobile stays full-viewport; `sm` / `md` / `lg` unchanged.
- **Consumer:** none required. A two-pane dialog (e.g. controlling-app Planung "Neuer Effekt") bumps `design-baseline` and passes `width="xl"`.
- **Breaking:** none; the `width` prop type widens.

## v0.62.0

- **Added (`list-with-detail`, contract v4.7, MANIFEST 4.11):** three optional, default-off props. `bulkSelectable` + `selectedIds` / `onBulkSelectChange` / `bulkActions` / `onBulkDelete` (table presentation only): a checkbox column; while a shown row is ticked, a bulk band ("{n} selected", the actions, "Clear selection") replaces the page's toolbar band. Ids a filter hides are pruned from the consumer's selection via `onBulkSelectChange` (not while loading/erroring). `detailStepping`: previous/next buttons in the detail overlay header that call `onRowSelect` with the adjacent row of `rows` (the displayed order), disabled at the ends. `summary`: a band above the body, sticky below the app header while rows scroll. New `labels` keys: `selectAll`, `selectRow`, `selectedCount`, `deleteSelected`, `clearSelection`, `previous`, `next`; new baseline label `clearSelection`.
- **Moved:** settings-table's `computeBulkSelection` / `resolveCountLabel` / `resolveBulkActions` now live in `archetypes/shared` (exported there); settings-table behaviour is unchanged (MANIFEST 3.9).
- **Consumer:** none required; pages that pass none of the new props render unchanged. A custom `BaselineLabels` object must add `clearSelection`.
- **Fixed:** the shared "Delete {n} selected" button (settings-table, list-with-detail) now calls `onBulkDelete` even when `onBulkSelectChange` is not passed; it was a silent no-op.
- **Breaking:** type-only, for a hand-built full `BaselineLabels` object (it must add `clearSelection`); no runtime break.

## v0.61.0

- **Changed (ADR-0018):** `matrix-grid`'s `inspector` renders on every viewport as the standard edge overlay over a dimmed backdrop, with list-with-detail's content-sized geometry (floor 28rem, ceiling `100vw − 4rem`, full-screen below `sm`); it no longer docks at ~480px beside a narrowed grid. The grid keeps its width and is inert while the overlay is open: switch lines with prev / next, or close (backdrop click, Escape, close button — all through `onBeforeSelect`) and click. `body` / `dock` keep the full column. The geometry is one shared class (`archetypes/shared/detailOverlay`) used by both surfaces. Contract v4.0, MANIFEST matrix-grid 4.0.
- **Consumer:** bump `design-baseline`; re-baseline screenshots of pages with an open inspector (controlling-app `workspace/planung`). Remove any layout that assumed the narrowed grid beside the panel.
- **Breaking:** placement only; no prop changes.

## v0.60.0

- **Added:** `ScrollCue` and `FIRST_COLUMN_CLASS` (`archetypes/shared`). `ScrollCue` is the one horizontal scroller with a right-edge fade while content lies past the edge (none at the end or when it fits), promoted from print-statement. `FIRST_COLUMN_CLASS` is the label-column width rule: ~8ch min, ~40% (`cqw`) max, truncated.
- **Changed (phone column allocation):** `matrix-grid`'s sticky label column follows `FIRST_COLUMN_CLASS` (the 180px floor now applies from `sm` only), so at 390px three value columns show. Right-aligned table cells (`alignClass("right")`: figures, amounts, dates, "35 / min") never wrap, in `list-with-detail`, `grouped-list` and `settings-table`; `settings-table` header cells never wrap and its identifier (name) cell truncates. Horizontal scrollers render through `ScrollCue`: `ui/Table`, `FigureTable` (report, statement-with-filters), `matrix-grid`, `calendar` week grid, `import-wizard` stepper (which now scrolls instead of cropping "4 Commit"), `kanban-board` lanes, the phone view-switch strip, print-statement. MANIFEST: list-with-detail 4.10, settings-table 3.8, grouped-list 4.7, matrix-grid 3.10, import-wizard 3.9, kanban-board 3.8, calendar 3.4, print-statement 1.2.
- **Changed (invariants):** `checkPageInvariants` adds `tableColumn` (a table's first text column under ~6ch fails) and `scrollCue` (a horizontal scroller clipping content with no `[data-slot="scroll-cue"]` sibling fails).
- **Consumer:** bump `design-baseline`; re-baseline phone screenshots of pages with tables, boards, matrices or a stepper. A page that hand-rolls an `overflow-x-auto` strip which overflows at phone width now fails `scrollCue` in its Playwright suite: wrap it in `ScrollCue` (or add the code to `knownGaps` with a ticket). The same failure has a second, quieter cause: a consumer that resolves `ui/` project-first (the two-entry alias array, `docs/PACKAGE.md`) keeps its own copied `src/components/ui/table.tsx`, which **shadows** the package's `Table` and so never receives this release's `ScrollCue` wrapper — it still renders the bare `overflow-auto` scroller, so any of its tables that overflows at phone width clips sideways with no `[data-slot="scroll-cue"]` sibling and fails `scrollCue`. Fix the copy, not the page: re-sync `table.tsx` from the donor (the diff-and-keep-or-delete rule in `docs/PACKAGE.md` — delete it when normalisation shows it identical or behind), or wrap the table in `ScrollCue`; `knownGaps` plus a ticket stays the escape hatch.
- **Moved:** `className` on `WizardStepper` and `FigureTable` now lands on the outer `ScrollCue` box (was the `<ol>` / the scroller); layout classes (margins, width) behave the same, flex or gap classes meant for the strip itself no longer reach it.
- **Breaking:** no API break; the new invariant codes can fail a consumer suite (see Consumer).

## v0.59.0

- **Changed (ADR-0017 compact density step):** surfaces tighten at every app density but touch (`useCompactDensity()`, new export of `ui/toolbar-band`); under touch (phones by default, `density="touch"`) they keep today's roomy step and no control target changes. `Table`: 13px body, `TableHead` `h-9`, `TableCell` `px-3 py-2` (~37px rows, was ~53px). `StatTile`: `px-4 py-2`, 24px value (~60px, was ~105px). `KeyValueList`/`KeyValueRow` and `MetricList`/`MetricRow`: unruled 28px rows (were ruled 38px).
- **Changed (chrome, every density):** `AppHeader` is 48px (was 64px) and no longer renders `title` (now optional; it names the header landmark). `AppSidebar` has one borderless 48px top row: brand mark + the `aboveNav` switcher (the app name becomes screen-reader text) or the app name; the separate bordered switcher row is gone. Kanban lanes (`BoardColumn`) drop the sunken tray, cards 6px apart (kanban-board MANIFEST 3.7). The toolbar band's Filter and View buttons are `ghost`. detail-overview MANIFEST 4.9.
- **Consumer:** bump `design-baseline`; re-baseline screenshots (every page with a table, stat tile, key-value or metric list, board, toolbar band, plus header and sidebar chrome) — controlling-app, hk-crm, brickshop-manager. An `aboveNav` switcher styled as an outlined full-width button with its own margin should become a ghost `w-full` button; under `collapsible="icon"` the slot is hidden (only the brand mark shows), so an icon-mode switcher variant no longer renders. To keep the roomy surfaces on desktop set `AppShell density="touch"` (also lifts controls to 44pt).
- **Breaking:** no (visual only; `AppHeader.title` became optional).

## v0.58.0

- **Added:** `list-with-detail` `detailActions` accepts the typed `HeaderActions` form (`{ primary, secondary, menu }`), rendered through the page header's renderer: at most 1 primary + 2 secondary inline, the rest behind one `⋯` menu (last in the actions row), destructive only in the menu. From `sm` up the typed row stays on one line and widens the overlay (ADR-0010 amendment); below `sm`, whenever `⋯` renders anyway, the secondaries fold into it too (primary + `⋯`); with no overflow they stay inline (primary + 1 secondary shows no `⋯`). Contract v4.6, MANIFEST 4.9.
- **Consumer:** none required; existing `ReactNode` callers render unchanged (uncapped). To get the cap, pass `detailActions={{ primary, secondary, menu }}`.
- **Breaking:** no.

## v0.57.2

- **Fixed:** the shared figure table (statement-with-filters, report) no longer squeezes the label column to one character at phone width. The label track is floored at `7rem`; below the grid's minimum width `FigureTable` scrolls horizontally, so no figure is dropped.
- **Consumer:** bump `design-baseline`; re-baseline screenshots of pages using these tables.
- **Breaking:** no.

## v0.57.1

- **Fixed (print-statement):** `PrintStatementShell` shows a screen-only right-edge fade while its body overflows to the right, so a clipped wide table no longer reads as complete; it hides at the scroll end, when the body fits, and in print. The gallery demo pins its Position column.
- **Consumer:** bump `design-baseline`; re-baseline `print-statement` screenshots.
- **Breaking:** no.

## v0.57.0

- **Changed (tokens, light theme only):** `--border` `220 13% 91%` (neutral, matches `--sidebar-border`; was bluish `214.3 31.8% 91.4%`); `--input` split from `--border`, now `218 16% 83%` (~1.5:1 on white, field and outlined-button edges show); `--foreground` / `--card-foreground` / `--popover-foreground` `222 22% 10%` (~17.9:1 on white; was saturated navy-black). `.dark` unchanged.
- **Added:** `--shadow-overlay` in `tokens.layer.css` (tinted ring plus two layers); `dialog`, `popover` and `sheet` use `shadow-overlay` instead of `shadow-lg` / `shadow-md`. Raised non-overlay surfaces keep the hairline.
- **Consumer:** bump `design-baseline`; a brand `tokens.css` that overrides these values keeps them. Re-baseline screenshots (light theme, most pages).
- **Breaking:** no (visual only).

## v0.56.0

- **Changed (ADR-0016, amends ADR-0007 §2):** the uppercase overline is retired for a quiet sentence-case hierarchy. Page title 30px (unchanged) > section heading 15px semibold foreground > card title 13px semibold foreground > body 13px; labels are 12px medium muted. No shared heading or label renders uppercase or letter-spaced any more.
- **Changed — visuals of these owners and every archetype composing them:** `SectionHeading` (15px bare, 13px inside a card) and `SectionCard` (title inside the card padding, no ruled `border-b` band; body `px-5 pb-4` under a title) — so `DetailSection` (detail-overview), grouped-list groups and form-page field groups; `StatTile` / `StatTileRow` labels (detail-overview stats, analytics-dashboard KPI row); `Sidebar` group labels (chevron now shows on hover / keyboard focus only); `SectionNav` group headings; `BottomNav` sheet title; kanban-board `BoardColumn` titles; the typed `<Overline>` (overline-typed v2.1); column headers via `COL_HEADER_CLASS` in shared `FigureTable` (report, statement-with-filters), `StatementTable` section rows, `CalendarShell` weekday labels, and the report and print-statement demos; `SurfaceHeaderBar` (list-with-detail detail sheet, `CrudDialogHeader`) and the matrix-grid `MatrixInspector` header lose their `border-b`; `Alert` `variant="warning"` is border-only (status colour on border and icon, foreground text, no tinted fill).
- **Added:** `SECTION_HEADING_CLASS` and `CARD_TITLE_CLASS` in `layout/overline`. `OVERLINE_CLASS` and `COL_HEADER_CLASS` keep their names and now carry the 12px label rung.
- **Consumer:** no API changes; bump `design-baseline`. Re-baseline screenshots (every page with a section card, stat tile, table header, sidebar, dialog/drawer header or warning alert). A hand-typed `uppercase tracking-*` label still renders the old look: compose `OVERLINE_CLASS` / `<Overline>` instead.
- **Breaking:** no (visual only).

## v0.55.2

- **Fixed:** the dialog/drawer header bar (`SurfaceHeaderBar`, used by the `list-with-detail` detail sheet and `CrudDialogHeader`) no longer squeezes its title to zero width next to several actions. The bar wraps, and the title block keeps a 12rem basis: actions that do not fit beside it move onto a row beneath the title. With one short action and a short title the header looks as before. A long title still truncates and never widens the sheet (ADR-0010 rule 3, amended).
- **Changed:** the `list-with-detail` sheet's close-button clearance moved from the actions row to the bar's right padding (`pr-13`), so the title clears the close button when the actions wrap. `ListWithDetailShell` no longer wraps `detailActions` in its own `shrink-0` div, and `CrudDialogHeader`'s actions group no longer has `shrink-0`.
- **Consumer:** none required; bump `design-baseline`. behandlungskompass can move its patient-detail actions back into `detailActions` (ticket `patient-detail-sheet-name-hidden`). Re-baseline screenshots of detail sheets or crud dialogs with several header actions.
- **Breaking:** no.

## v0.55.1

- **Fixed:** `transaction-document` with `ledger.compactRowLocks`: the 12px ledger-body pull-up (`sm:-mt-3`) and the `h-6` header row (`h-9 sm:h-6`) from v0.55.0 now apply from the `sm` breakpoint only. On a phone the shorter page put a ledger lock button under the next-step panel's action buttons (a tap overlap in brickshop-manager's phone visual check). Laptop widths are unchanged.
- **Consumer:** none; bump `design-baseline`.
- **Breaking:** no.

## v0.55.0

- **Changed:** `transaction-document`: in a toned (warning/error) next-step panel (any ledger mode; default tone is unchanged) whose side effects are all failed, they render under the description inside the panel's text column instead of a separate "Running alongside" block (every failed effect stays visible; the row uses `leading-4`); and, only with `ledger.compactRowLocks`, the ledger header row is `h-6` (was `h-9`) and the ledger card's top padding above it shrinks by 12px (unless the ledger itself is locked, which keeps its note above the table). Non-compact ledgers are unchanged.
- **Measured:** brickshop-manager `/orders/:id (shipped, no carrier scan)` at `laptop14Window` (1133x739): ledger Total row bottom 774px on v0.54.0, 748px with the first cut (h-7, pt-0.5), at or under 739px (visual check passes with the known-failing entry removed) with this release.
- **Consumer:** none; re-baseline screenshots of toned documents and compact-lock ledgers.
- **Breaking:** no.

## v0.54.0

- **Changed:** `HEADING_ROW_CLASSES.actions` (every `PageHeader`, `PageFrame`, `NestedPageHeading` and the transaction-document header): from a 768px (`@3xl`) row the cap rises from 60% to 80% (768px is the narrowest row where a primary + secondary + overflow cluster fits one line), so it no longer wraps beside the title at a laptop window. The cluster no longer shrinks from that width (the title absorbs it). A wider cluster still wraps instead of overflowing, and the title keeps at least 20%. Below `@3xl` nothing changes.
- **Changed:** `transaction-document`: with `ledger.compactRowLocks` the ledger header row is `h-9` instead of the shared `h-12`. Default rendering is unchanged.
- **Consumer:** no new props. Re-baseline screenshots of pages with header actions at 768px+ column width and of compact-lock ledgers; brickshop-manager bumps `design-baseline` and re-runs its visual check.
- **Breaking:** no.

## v0.53.1

- **Fixed:** `checkPageInvariants` / `assertPageInvariants` measure against `device.viewport.width` instead of `window.innerWidth`, and report `overflow:` when the layout viewport has grown past it. Under mobile emulation the viewport grows to fit overflowing content, so real phone overflow (and `clipped:` edges) passed silently. `device` must now carry `viewport` (every `devices.*` triad entry does).
- **Consumer:** none if you pass a `devices.*` entry; expect previously hidden phone overflow to start failing.
- **Breaking:** no for API; stricter check.

## v0.53.0

- **Changed:** `transaction-document` (contract v1.7): with `ledger.compactRowLocks`, a locked cell's lock icon now sits inline left of its figure (one line per row, not stacked above it), and a column lock (`LedgerColumn.lock`) moves from a note row above the table into the ledger card's title line as a lock icon with a popover (reason and way out; keyboard and touch reachable, sr-only reason). Default rendering is unchanged. `LedgerTable` gains `columnLocksInHeader` (the shell sets it with `compactRowLocks`; a standalone ledger keeps its notes).
- **Changed:** `identity.progress` now renders full width under the header instead of inside the header's subtitle column, so a six-step line stays on one line at a laptop window instead of wrapping beside the header actions. Applies to every document that sets `identity.progress`; no prop change. The line now sits between the header and the next-step card.
- **Consumer:** no new props; `compactRowLocks: true` already covers the lock changes. Re-baseline any screenshot of a document with a progress line.
- **Breaking:** no.

## v0.52.0

- **Changed:** layout switches of seven primitives now key on their own container width instead of the viewport (the `DetailOverviewShell` `@container` pattern): `StatTileRow` (`sm` to `@4xl`), `KeyValueRow`/`KeyValueList` (`md` to `@sm`, so the 300px rail stacks label over value), `CardGridBody` and `DashboardGrid` (`sm`/`lg` to `@4xl`/`@5xl`; `DashboardWidget` spans follow), `StructureBuilderShell` (`lg` to `@4xl`), `SettingsTableShell` edit pane (`md` to `@4xl`), `SectionNavShell` (`md` to `@4xl`), `DashboardGrid` gap (`md:gap-5` to `@2xl:gap-5`). Inside `AppShell` (256px sidebar) the real column is narrower than the viewport, so the wide layouts now start later: a ~780px column keeps the narrow layout of every one of them (`@4xl` = 896px; this is the intended jump from the old 640px `sm` point, e.g. the KPI strip stays single-column below 896px), while the 1144px laptop column shows the wide layout. In detail-overview the main column beside the 300px rail is ~820px on a laptop, so its KPI strip now stacks there.
- **Consumer:** `StatTileRow`, `DashboardGrid`, `SectionNavShell` forward `className` to a new outer `@container` wrapper (the element the parent lays out), the grid/surface sits inside it; `CardGridBody` gains a wrapper element. Layout classes like `lg:col-span-2` / `h-full` still apply to the laid-out element. Re-baseline pixel snapshots of affected pages. `KeyValueRow` has no container of its own and must sit in `KeyValueList` (the `<dl>` is its container), otherwise it queries whatever ancestor container exists. A wrapper is `container-type: inline-size`, so do not place one as a shrink-to-fit flex/grid item. `check:viewports` gains a ~780px-column vs wide-column assertion on the analytics-dashboard.
- **Not converted (own tickets on `main`):** `DashboardPeriodPair` (`dashboard-period-pair-container-query`), `DashboardAssignmentList` (`dashboard-assignment-list-container-query`), `CrudDialogBody` two-column grid (`crud-dialog-body-two-column-container-query`). `SettingsTableShell` column `hideBelow` tiers now key on the body's container too (`md` hides below 896px, `2xl` below 1152px); the shared `hideBelowClass` used by the list-with-detail table body and matrix-grid stays viewport-keyed (follow-up `settings-table-edit-surface-container-query`).
- **Consumer (SettingsTableShell):** the edit pane now appears when the body's container is at least 896px wide, not at viewport `md`. A consumer that opens its edit dialog from a viewport check (`useIsMobile`) must switch to the shipped `useEditPaneNarrow(ref)` (exported from `design-baseline/archetypes/settings-table`, with `SETTINGS_TABLE_EDIT_PANE_MIN_WIDTH`; `ref` wraps the shell; see `src/examples/settings-table-demo.tsx`), otherwise a column between 768px and 896px of body width has neither pane nor dialog.
- **Breaking:** yes for `SettingsTableShell` consumers that pass `editPane` and open a viewport-keyed dialog fallback (migration above); otherwise no (visual threshold change only).

## v0.51.0

- **Added:** `transaction-document` (contract v1.6): `ledger.compactRowLocks` (also `LedgerTable` `compactRowLocks`), opt-in. A row's cell lock shows as a lock icon beside the locked figure, with the reason and way out in a popover opened from it (keyboard and touch reachable; the reason also reads aloud without opening), instead of a sentence under the line's label. Default off: no ledger changes unless it opts in.
- **Consumer:** set `ledger={{ ..., compactRowLocks: true }}` to keep a 2-item ledger's Total above the laptop fold.
- **Breaking:** no.

## v0.50.8

- **Fixed:** `ComboboxField` groups options with an in-place push instead of re-spreading the bucket per option (O(n²) per group on every `onSearch` result). Group and option order unchanged.
- **Consumer:** none.
- **Breaking:** no.

## v0.50.7

- **Fixed:** `structure-builder` keyboard palette placement no longer drops focus to `<body>`: contract v1.1 specifies focus moves to the next palette item's place action (previous if last; the placed tree line when the palette empties). `StructureTree` rows now carry `data-node-id`; demo and `templates/structure-builder.tsx` follow the rule.
- **Consumer:** pages scaffolded from the old template can copy its `focusAfter` effect.
- **Breaking:** no.

## v0.50.6

- **Fixed:** a joined `NativeField` in the mobile `PageFrame` filter sheet no longer overflows its control — the sheet's existing re-scope (the one that already fixed the `SelectTrigger` `button` and `SegmentedControl` `radiogroup` rows) now also re-scopes the `NativeField` grid row's track to `130px + minmax(0,1fr)`, and the value cell carries `min-w-0` so a number input can shrink below its 258px intrinsic width. In the toolbar band itself the value column still floors at `max-content` (the band scrolls, it does not clip the value), so a content-sized band is unchanged.
- **Consumer:** none; only the filter sheet's number inputs shrink to fit. No prop or behaviour change.
- **Breaking:** no.

## v0.50.5

- **Fixed:** `MatrixGridShell` with `emptyState` no longer drops the `body` and `dock` workbench slots; the empty state replaces the grid only, and `body` then `dock` render below it (`matrix-grid` contract v3.9). Without `body` / `dock` the empty-state DOM is unchanged.
- **Consumer:** none. controlling-app `workspace/planung` with no plan lines now keeps its config panel.
- **Breaking:** no.

## v0.50.4

- **Changed:** `AppShell`'s `<main>` drops its top padding to 16px (`has-[.db-document-column]:pt-4`) on pages that carry `DOCUMENT_COLUMN_CLASS` (transaction-document), so the breadcrumb sits 16px under the app header at every width. Horizontal and bottom insets, and every other archetype, are unchanged.
- **Consumer:** none; a document-column page renders 32px (md) / 40px (xl) higher. Re-baseline pixel snapshots of such pages.
- **Breaking:** no.

## v0.50.3

- **Fixed:** `JoinedLabelText` sets `title` to its text when the label is a string, so a joined toolbar label ellipsized at the `max-w-32` cap (SelectTrigger, SegmentedControl, ToggleField, NativeField) shows its full text on hover. ReactNode labels get no `title`.
- **Consumer:** none.
- **Breaking:** no.

## v0.50.2

- **Fixed:** `DialogContent` spaces a direct `<form>` child with `grid gap-4` (`[&>form]:grid [&>form]:gap-4`), so a header / input / footer inside the form no longer sit flush. `usePrompt` drops its now-redundant `grid gap-4` on the form.
- **Consumer:** controlling-app drops the manual `mt-4` on the Input at `dashboard-templates/page.tsx:156` (else 32px above the input); a direct form child using `space-y-*` would get doubled spacing.
- **Breaking:** no.

## v0.50.1

- **Changed:** `SettingsTableShell` splits its props with the new `PAGE_SHELL_FRAME_KEYS` / `splitShellFrameProps` (exported from `layout/PageFrame`) and spreads the rest into `SettingsTableBody`, so a new body prop reaches the body with no shell edit. `SettingsTableBody` skips its count/bulk derivation when `band={false}`. No prop or behaviour change.
- **Consumer:** none.
- **Breaking:** no.

## v0.50.0

- **Added:** `WizardShell` takes `viewSwitch`, `viewOptions` and `viewOptionsLabel` (import-wizard contract 2.4, MANIFEST 3.8) and forwards them to `PageFrame` in both the stepper and the `done` state. The history toggle ("New import" / "History") goes in `viewSwitch`; display-only toggles (decimals) in `viewOptions`. Demo shows one route hosting `WizardShell` and `ListWithDetailShell` behind the same switch.
- **Consumer:** controlling-app `/workspace/import` moves its tab strip into `viewSwitch` and its decimals checkbox into `viewOptions`, and drops its direct `PageFrame`.
- **Breaking:** no.

## v0.49.1

- **Added:** `design-baseline-playwright` always passes `--add-host host.docker.internal:host-gateway` (resolves the name on a Linux engine; no-op on Docker Desktop) and splices `DESIGN_BASELINE_PLAYWRIGHT_DOCKER_ARGS` (whitespace-split `docker run` args: `--network`, `-e`, `-v`) before the image name. Documented in `docs/PACKAGE.md` Gate 3 setup.
- **Consumer:** none required; compose-served consumers can drop their `uname`-based host switch.
- **Breaking:** no.

## v0.49.0

- **Added:** `WizardPanel` (import-wizard contract 2.3, MANIFEST 3.7): the embeddable wizard frame — stepper, step body and Back / Next·Commit footer with no `PageFrame` and no title, for Dialog and tab-body hosts. Props: `steps`, `current`, `onBack`, `onNext`, `onCommit`, `canProceed`, `busy` (spinner + disabled footer), `nextLabel`, `commitLabel`, `backLabel`, `busyLabel`, `firstBackLabel` + `onFirstBack` (outline exit button on the first step), `stateLabels`, `className`. `WizardShell` now composes it (public props unchanged); its busy commit button now shows a spinner. Dialog-hosted demo added to the gallery.
- **Consumer:** controlling-app swaps its local `WizardShell` for `WizardPanel` as a rename and deletes the local copy.
- **Breaking:** no.

## v0.48.1

- **Fixed:** `DetailOverviewShell` rail layout switches on its own container width (`@container`, `@4xl` = 896px) instead of the viewport `lg`, so inside `AppShell` (sidebar eats 256px) a ~780px column stacks instead of squeezing the main column next to the 300px rail. Class change only, no new prop.
- **Consumer:** none required.
- **Breaking:** no; visual change between ~1024px and ~1150px viewports (stacked instead of rail).

## v0.48.0

- **Added:** grouped-list work-queue variant (contract 4.6, MANIFEST 4.6): `WorkQueueViewSwitch` (Open · Completed · All with counts, for the shell's `viewSwitch`), `WorkQueueGroups` (one card per non-empty workflow step with a toned count and one bulk action; empty steps collapse into one pipeline line; 44px open / 38px archive single-line rows) and `WaitingAgeCell` (age toned by warning/danger thresholds). New shared `WorkflowStep` / `WorkflowTone` types, exported from `grouped-list` and `transaction-document`; `TransactionNextStepTone` is now an alias of `WorkflowTone` (same union), and `TransactionDocumentShell`'s `nextStep` takes an optional `step: WorkflowStep` that supplies the panel tone and the default title (contract 1.5, MANIFEST 1.6); a step-keyed `nextStep` rejects its own `tone` at type level.
- **Consumer:** none required. Work-queue pages (orders, invoices) adopt the variant instead of hand-rolling status tabs.
- **Breaking:** no.

## v0.47.0

- **Added:** transaction-document compact header and next step (contract v1.4, MANIFEST 1.5; operator mockup V2). `TransactionNextStep.secondary?: HeaderAction[]` (at most two) renders outline buttons beside the primary (extras beyond two are dropped) in one right-aligned, wrapping row next to the title and description (hidden with the primary under a `locks.nextStep`). `sideEffects` render as one inline wrapping line (icon + label + link per effect, state kept). `TransactionProgressStep.date?: Date | string` renders after the label ("Placed 30.10."; a `Date` as day.month in the page locale). `facts` also accepts `TransactionFactGroup` (`{ title, items, subline?, change?, lock? }`) beside flat facts. The header uses the new `PageFrame`/`PageHeader` `titleStep="document"` (shell-only, not in `PageShellFrameProps`): 24px h1, tighter header-to-body gap. The next-step "Next step" eyebrow is now screen-reader-only (prefixed to the heading).
- **Consumer:** none required; optional: move state actions into `nextStep.secondary`, step dates into `progress[].date` (and drop them from facts), related facts into groups.
- **Breaking:** no for API; visual change — transaction-document pages render a shorter header and next-step panel.

## v0.46.3

- **Fixed:** `TransactionDocumentShell` shows the document number once: when `title` equals `identity.id`, the header `td-id` chip renders the copy button only (no repeated number text). A differing title is unchanged (MANIFEST 1.4).
- **Consumer:** none required.
- **Breaking:** no.

## v0.46.2

- **Fixed:** `BoardCard`s keep their border and raised fill when the board is nested in another raised surface (a titled `SectionCard`, a dialog/drawer, a parent `PageFrame`). `BoardColumn` now resets the nested-surface context for its cards: a sunken lane starts a fresh surface (ADR-0015 rule 2 amendment; kanban-board contract v3.6, MANIFEST 3.6). Top-level boards are unchanged.
- **Consumer:** none required.
- **Breaking:** no.

## v0.46.1

- **Changed:** `PageFrame` `body="stack"` keeps the toolbar band (search, filters, mobile filter sheet) as a band-only card when no child renders (e.g. every group hidden by an active search); it used to drop the band, so the search could not be cleared. `GroupedListShell`'s per-shell guard for this is removed.
- **Consumer:** none required.
- **Breaking:** no.

## v0.46.0

- **Changed:** `FormPageShell` renders a `PageFrame` stack body (contract v3.3, MANIFEST 3.3, ADR-0015): each field-group `SectionCard` is its own bordered, rounded card on the canvas, and the shell no longer wraps the children in a padded inset div. `FormPageActions` stays outside every card (sticky on the phone).
- **Consumer:** a form with fewer than 3 groups, or a field grid, must wrap its fields in one untitled `SectionCard` (bare fields would sit on the canvas); the shell owns the gap between cards, so the `<form>` needs no spacing class (drop a `space-y-*` to avoid doubling it). The `<form>` must be a direct child of the shell (a wrapper `<div>` loses the card gap). `FormPageActions`' mobile bar now defaults to 0.75rem side padding when no `--form-inset` is published (was 0); surfaces that publish it (`FORM_INSET_CLASS`) are unchanged.
- **Breaking:** no for API; visual change — groups render as separate cards, and bare fields sit on the canvas until wrapped.

## v0.45.0

- **Changed:** `GroupedListShell` renders a `PageFrame` stack body (contract v4.5, MANIFEST 4.5, ADR-0015): each `GroupedListSection` is its own bordered, rounded card on the canvas with a stack gap between (the `space-y-8` wrapper is gone), the toolbar band rides on the first card, and the loading / empty / error planes render inside one card (`data-slot="grouped-list-state"`).
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.44.0

- **Changed:** `DetailOverviewShell` renders a `PageFrame` stack body (contract v4.4, MANIFEST 4.7, ADR-0015): each main-column `DetailSection` and the stat-tile row is its own bordered, rounded card on the canvas with the stack's gap. The identity sections stay chromeless and hairline-divided inside one card — the sticky rail (`layout="rail"`, one card at `lg`; below `lg` the summary and references are one card each, references still last) or the summary band (`layout="vertical"`). `width` presets and the rail's sticky clamp are unchanged. Nested under a parent `PageFrame` the body keeps the flat look.
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.43.0

- **Changed:** `SettingsSectionsShell` renders a `PageFrame` stack body (settings-sections contract v1.1, MANIFEST 1.1, ADR-0015): each `SettingsSection` is its own bordered, rounded card on the canvas with a gap between; the `divide-y` wrapper is gone and `data-slot="settings-sections"` is kept on a `display: contents` wrapper inside the stack body, so existing selectors keep working.
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.42.0

- **Changed:** `DashboardShell` renders a `PageFrame` stack body (contract v4.7, MANIFEST 4.7, ADR-0015): a band-only first card holds the filters when any band slot is set, the KPI row is one raised card, and each `DashboardWidget` is its own bordered, rounded `SectionCard`. `DashboardGrid` is a gapped grid (`gap-4 md:gap-5`, same column breakpoints) with no hairline cell rules. Edit mode (move/configure/remove, drag and drop) is unchanged; the drop target shows a ring instead of a fill.
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.41.0

- **Changed:** `BoardShell` renders a `PageFrame` stack body (kanban-board contract v3.5, MANIFEST 3.5, ADR-0015): the toolbar band sits on a band-only first card (an empty `SurfaceFrame`, rendered only when the band has content); the lane row (`data-slot="board-lanes"`) follows on the canvas and keeps its own horizontal scroller and the full-bleed marker.
- **Changed:** `BoardCard` is the raised card — `rounded-lg`, hairline border and `surface-raised` fill on the canvas (was `rounded-md border bg-card`); nested in another raised surface it drops both. `BoardColumn` lanes move from the canvas tone to `bg-surface-sunken`, still unbordered. Refs, prop spreading and the dashed empty drop zone are unchanged.
- **Added:** `useRaisedChrome()` in `layout/surface.ts` — the one raised-surface chrome string (border + fill unless nested); `SurfaceFrame`, `StatTileRow` and `BoardCard` read it.
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.40.0

- **Changed:** `TransactionDocumentShell` renders a `PageFrame` stack body (contract v1.3, MANIFEST 1.3, ADR-0015): next step, ledger, facts and history are each their own bordered `SectionCard` on the canvas (`data-slot`s unchanged); the next-step card keeps its tone fill as the toned callout. The phone's sticky primary bar stays in the stack body, outside every card.
- **Changed:** the Td page width has one bound. The shell's local `max-w-4xl` is gone; its root carries the derived marker `DOCUMENT_COLUMN_CLASS` (`db-document-column`, `layout/surface.ts`, dropped when nested), and `AppShell`'s content column bounds itself to the new `--db-document-max: 896px` token when it holds one — the wide-desk steps no longer apply (ADR-0015 amendment to ADR-0007 §1).
- **Added:** `SectionCard` passes `id`, `aria-*` and `data-*` attributes to its `<section>` (identity hooks only; no `style` or handlers).
- **Changed:** the `tapOverlap` page invariant (`design-baseline/testing/invariants`) no longer counts a bottom-pinned bar (sticky/fixed with `bottom` set, below the target's top) as a neighbour's overhang when the page can still scroll the target clear above it — for every page. A top-pinned bar, or a target behind a bar on a page that cannot scroll it clear, still fails (fixture-tested). Td needed it once the stack body let its phone bar actually stick over the scrolling cards.
- **Consumer:** none required.
- **Breaking:** no (visual change only).

## v0.39.0

- **Changed:** every un-nested raised surface — `SurfaceFrame` (so every `PageFrame` page), `SectionCard` (default and `muted` tone) and `StatTileRow` — now carries a hairline `border` on the canvas; a raised surface nested in another drops both border and fill, including a nested `muted` `SectionCard` (ADR-0015, superseding ADR-0007 §3).
- **Added:** `PageFrame` `body?: "frame" | "stack"` (default `"frame"`). `"stack"` renders the `PageHeader`, then each child as its own raised card in a gap column, with the toolbar band on the first card (`ToolbarLeadContext`; `SectionCard` / `SurfaceFrame` render it above their title bar). Omitted from `PageShellFrameProps`: the archetype shell chooses it. No shell uses it yet.
- **Added:** `_adherence.json` rule `pageframe-body-call-site` (error) — `body=` on `<PageFrame>` outside `src/components/archetypes/**` and `src/components/layout/**` — and the scanner's `wholeFile: true` pattern mode for multi-line JSX tags.
- **Consumer:** none required; pages render a hairline border around their surface after updating.
- **Breaking:** no (visual change only).

## v0.38.1

- **Changed:** the toolbar band moves out of `PageFrame` into one internal `ToolbarBand` (+ `BandChrome`), used by `PageFrame`, `SurfaceFrame` and `SettingsTableBody`. `MAX_INLINE_FIELDS` is still exported from `PageFrame`.
- **Fixed:** a `SettingsTableBody` toolbar now collapses into the Filter sheet below `md` and past four inline fields, like every `PageFrame` page, instead of wrapping; on desktop the tab band no longer wraps, it scrolls sideways and moves fields past four into the sheet.
- **Consumer:** none.
- **Breaking:** no.

## v0.38.0

- **Added:** transaction-document mockup fidelity (contract v1.2, MANIFEST 1.2). The shell bounds its content column (`max-w-4xl`) so ledger amounts stay beside their labels on wide screens. `TransactionLedger.result?: LedgerResult` (`{ label, value, kind, detail? }`, toned by its sign) renders one emphasized result line after the totals. `TransactionNextStep.tone?: TransactionNextStepTone` (`default | warning | danger | success`, contract-keyed to the state; omitted = the unchanged neutral panel) tones the panel; `_adherence.json` excludes it from `archetype-appearance-noun-prop` citing that keying rule. `TransactionIdentity.progress?: TransactionProgressStep[]` (`{ label, state: "done" | "current" | "pending" }`) renders one quiet ordered progress line under the summary, current step bold. Demo: the sales order declares Charged · Cost only, a Profit result line, a warning next step and a progress line.
- **Added:** label key `documentProgress` (`BaselineLabels`, En + De).
- **Not adopted:** the mockup's one-card-per-section — sections stay inside the frame's one raised surface (ADR-0008 §3, no card-in-card).
- **Consumer:** brickshop-manager `/orders/:id` drops its per-line Profit/Margin columns for `ledger.result`, sets `nextStep.tone: "warning"` for stuck shipments, and passes `identity.progress`.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add `documentProgress`). The Td page column is now bounded.

## v0.37.0

- **Added:** transaction-document ledger cell locks and in-ledger add/remove (contract v1.1, MANIFEST 1.1). `LedgerRow.locks?: Record<columnKey, Lock>` closes one line's cell in an editable column — read-only value plus a `LockNote` naming the column, its reason and way out — while other lines stay editable. `TransactionLedger.onAddRow` (+ optional `addRowLabel`, default "Add line") renders the ledger's own add control; `onRemoveRow(rowId)` adds a remove control per line (`LedgerRow.removable: false` opts a line out). `LedgerRow.actions?: LinkAction[]` renders per-line links. A locked ledger shows neither add nor remove. Demo: the purchase order has editable Cost with one cell locked to the accepted offer and add/remove lines.
- **Added:** label key `addLine` (`BaselineLabels`, En + De).
- **Consumer:** brickshop-manager `/orders/:id` can lock item-line Cost cells with `locks: { cost: … }` and move Add cost / delete-line out of the header menu into `onAddRow` / `onRemoveRow`.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add `addLine`).

## v0.36.0

- **Added:** `DashboardPeriodPair` halves (`month` / `ytd`) accept `{ label, body, actions? }` (types `DashboardPeriodBody`, `DashboardPeriodHalf`) besides the figure form: the label is a sub-heading, `body` a chart, `actions` an edit button beside it. Contract v4.4, MANIFEST 4.6.
- **Consumer:** controlling-app `/workspace/dashboard` renders each KPI's month + YTD chart tiles as one `DashboardPeriodPair` with chart-body halves.
- **Breaking:** no. The figure form renders as in v0.35.0.

## v0.35.0

- **Added:** `DashboardPeriodPair` (analytics-dashboard contract v4.3, MANIFEST 4.5), exported from `design-baseline/archetypes/analytics-dashboard`, with types `DashboardPeriodPairProps` and `DashboardPeriodFigure`. One widget holds a metric's month and year-to-date figures (`title`, `month`, `ytd` as `StatTile` label / value / hint; optional `description`, `actions`, `edit`, and `state` — the Layer 7 loading / empty / error plane that replaces both figures in the same cell): month left, YTD right, stacked month first on the one-column layout. It takes no `span`: the Layer 6 keying rule fixes the paired-period kind at full width, so a pair never splits across grid rows and two pairs are two rows. `DashboardGrid` keeps its fixed 1 / 2 / 3 columns. Living demo: two pairs at the top of the analytics-dashboard gallery entry, plus a "Month + YTD pair" kind in its tile config dialog.
- **Consumer:** controlling-app `/workspace/dashboard` replaces each month + YTD pair of one-column widgets with one `DashboardPeriodPair`.
- **Breaking:** no.

## v0.34.0

- **Added:** `FeedbackButton` in `design-baseline/layout`: a floating button opening a keyboard-operable dialog (textarea, Ctrl/Cmd+Enter submits, pending and error states, closes only on success). It hands a typed `FeedbackPayload` (`text`, `appName`, `version`, `route`, `userId`, `userRole`, `userAgent`, `consoleErrors`, `timestamp`) to the app-supplied async `onSubmit`; it never sends mail itself. Also exported: pure `formatFeedbackMail(payload)` → `{ subject, body }` (subject `[feedback] <app>: <first line>`, free text first, then a labelled context block) and `installConsoleErrorBuffer()` (idempotent; keeps the last 10 `console.error` messages). No screenshot and no `html2canvas` in v1. Gallery entry: `FeedbackButton`.
- **Consumer:** optional. Call `installConsoleErrorBuffer()` once at startup, mount `<FeedbackButton … onSubmit={…} />`, and send `formatFeedbackMail(payload)` to the intake mailbox from the backend.
- **Breaking:** no.

## v0.33.0

- **Added:** archetype `Td` (`transaction-document`, page kind), exported from `design-baseline/archetypes/transaction-document`. `TransactionDocumentShell` is the page for a sales order, offer or purchase order: five typed slots placed by the shell and no free content slot — `identity` (number with copy, one status, one attention flag, a summary sentence, the document `chain`), `nextStep` (the only home of the primary action, plus its automatic `sideEffects` `{ label, state: done | pending | failed, link? }`; pinned to the bottom on a phone), `ledger` (columns declared per document type with a `priority`; columns that don't fit move into each row's second line, so it never scrolls sideways; editable mode via `onCellChange` on `editable` columns), `facts` (typed, locale-formatted, each with an optional Change link) and `history` (collapsed). Header `actions` take the typed model without `primary` (≤ 2 secondaries inline, the rest in ⋯). `locks` (slot) and `lock` (fact / ledger column) render a reason plus a way-out link. Helpers `fitColumns`, `parseFigure`. Contract: `docs/archetypes/transaction-document.md`; ADR-0014; scaffold with `design-baseline new-page transaction-document <Name>`.
- **Added:** label keys `copyId`, `idCopied`, `documentChain`, `nextStep`, `runningAlongside`, `sideEffectDone`, `sideEffectPending`, `sideEffectFailed`, `ledger`, `ledgerItem`, `facts`, `history`, `locked` (`BaselineLabels`, En + De).
- **Gallery:** `check:viewports` runs all three transaction-document demo documents at the triad and the sweep widths, asserting no sideways ledger scroll, the long title in full, and the pinned phone primary.
- **Consumer:** none required. brickshop-manager can rebuild `/orders/:id`, the offer pages and the purchase-order page on `TransactionDocumentShell`. A custom `BaselineLabels` object must add the new keys.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add the keys above).

## v0.32.0

- **Added:** `design-baseline/testing/devices` exports `laptop14Window` (1133 x 739, scale 2, a real 14-inch MacBook Chrome window) and `widthSweep` (1024 / 1133 / 1280 at height 739). Invariant-only real-window widths, not delivery devices: `devices` and `playwrightProjects` still hold exactly `desk27`, `laptop14`, `phone`. `check:viewports` runs the page invariants for every `kind: page` archetype at each sweep width (no screenshots), with its own per-page-and-width `SWEEP_GAPS` map (docs/STYLE.md "The device triad").
- **Gallery:** the detail-overview demo header uses typed actions (nine verbs incl. a destructive Delete order), so the sweep exercises a crowded header row at 1133 wide. Its triad pixel baselines changed accordingly.
- **Consumer:** optional — a consumer's Playwright suite may call `assertPageInvariants(page, device)` at `widthSweep` too. No change needed.
- **Breaking:** no.

## v0.31.0

- **Added:** typed page-header actions on `PageFrame` (so every page shell): `actions={{ primary, secondary, menu, renderLink }}` with `HeaderAction = { label, onSelect?, href?, icon?, disabled?, destructive? }`. One shared renderer behind all three `PageFrame` paths (default `PageHeader`, nested `NestedPageHeading`, host-titled row) enforces the existing PLACEMENT.md rule: at most 1 primary + 2 secondary buttons inline, the rest behind one `⋯` menu (`RowActionsMenu` with a header trigger, label `headerActions` "More actions" / "Weitere Aktionen"), and a `destructive` action only inside that menu. `StructureBuilderShell` merges its History / Save into the typed form. `design-baseline/layout` exports `HeaderAction`, `HeaderActionItem`, `HeaderActions`, `isHeaderActions`, `MAX_SECONDARY_ACTIONS`. Living demo: "9 typed actions" in the `PageFrame` gallery entry.
- **Added:** `RowActionsMenu` items take an optional `href` (rendered through a new optional `renderLink` hook, default `<a>`), `onSelect` is optional, and `row` may be omitted for `RowActionsMenu<void>`.
- **Deprecated:** passing rendered nodes to `PageFrame` `actions` (typed as the `@deprecated` alias `LegacyHeaderActions`, so only the node form is flagged). It renders unchanged for this minor and bypasses the hierarchy; it will be removed in a later breaking bump, tracked by backlog ticket `docs/backlog/remove-pageframe-flat-actions-node-form.md` (controlling-app, hk-crm, brickshop-manager migrate first).
- **Consumer:** move header actions to the typed form (controlling-app, hk-crm, brickshop-manager — e.g. brickshop-manager `/orders/:id` with 9 actions incl. Delete Order).
- **Breaking:** no.

## v0.30.0

- **Added:** `body` and `dock` slots on `MatrixGridShell` (`matrix-grid` contract v3.8, MANIFEST 3.8, ADR-0013). `body` renders below the grid in the same column (a config panel, read-only preview matrices as nested `MatrixGridShell`s); `dock` renders last (a summary). With the `inspector` docked, grid, `body` and `dock` share the column beside it. The contract narrows "one matrix per route" to one *editable* matrix; read-only previews in `body` are conformant. Living demo: mode "workbench" in the matrix-grid gallery entry. `check:viewports` checks it at the device triad with the inspector open.
- **Consumer:** none required. controlling-app `workspace/planung` can move off bare `PageFrame` onto `MatrixGridShell` with `inspector` + `body` + `dock`.
- **Breaking:** no. Without `body` / `dock` the shell renders unchanged.

## v0.29.5

- **Fixed:** `HeadingRow` (so `PageHeader`, `NestedPageHeading` and every shell through `PageFrame`) keys its side-by-side layout on the row's own container width (`@container`, `@xl:`) instead of the viewport `sm:` breakpoint, and the actions block no longer carries `shrink-0`: it wraps within at most 60% of a side-by-side row. In a sidebar-narrowed content column a header with many actions no longer collapses the title or overflows `main`. Living demo: "Order title + 9 actions in a ~780px column" in the `PageHeader` gallery entry.
- **Consumer:** none. Supersedes the v0.10.3 viewport-`sm` stacking.
- **Breaking:** no. A header in a wide column renders unchanged (title left, actions right). A header whose own column is under 36rem now stacks its actions beneath the title even on a wide viewport (the `settings-table` desk27 baseline changed only for its ~430px "Empty (with CTA)" column).

## v0.29.4

- **Changed:** completes the v0.29.2 touch lift. `useTouchLift` now reads `useAppDensity() === "lg"` and lifts only an explicit `sm` (and `Input`'s `sm14`) to `lg` (`h-11`); an explicit `default` is no longer lifted (it stays `h-9`, as `lg` / `lg18` stay). `Button size="sm"`, `SegmentedControl size="sm"` and `ToggleField size="sm"` now lift too, beside `Input`, `SelectTrigger` and `SearchInput`. `docs/STYLE.md` "App touch density" names all six primitives and the opt-out.
- **Gallery:** the settings-table demo carries a dense `Input size="sm"` table column, so `check:viewports` runs `tapTargets` on it at the phone device.
- **Consumer:** none needed. A consumer that relied on v0.29.2 lifting an explicit `default` on touch gets `h-9` back.
- **Breaking:** no. Non-touch renders are byte-identical.

## v0.29.3

- **Fixed:** `design-baseline/testing/invariants` no longer reports `phoneNav` ("phone has no navigation") on a centered off-app screen. `AuthCard` now carries `data-slot="auth-card"`, and the check is skipped when that marker is present and no `AppShell` content column is; the "desktop sidebar on phone" branch and every other invariant are unchanged.
- **Consumer:** none needed; drop `phoneNav` from `KNOWN_FAILING` for sign-in / not-authorized / 404 cells (e.g. controlling-app `login` @ phone).
- **Breaking:** no. An `AppShell` page with no BottomNav or sidebar trigger still breaches `phoneNav`.

## v0.29.2

- **Changed:** under app touch density (phone default, `density="touch"`), an explicit compact step lifts to `lg` (`h-11`) on `SelectTrigger` (`size`), `Input` (`size` `sm` / `sm14` / `default`) and `SearchInput` (`inputSize` `sm` / `default`), the same lift `Button`'s `icon` / `icon-sm` already get. `lg` / `lg18` are unchanged. `docs/STYLE.md` "App touch density" documents it.
- **Consumer:** none needed; `size="sm"` call sites that failed the `tapTargets` invariant on phone now pass. Without touch density nothing changes.
- **Breaking:** no. Non-touch renders are byte-identical.

## v0.29.1

- **Added:** `MatrixGridShell` takes `backHref` / `backLabel` (and `renderBackLink`), the same three props as the other shells (`matrix-grid` contract v3.7, MANIFEST 3.7). A matrix page under a parent route shows the page header's back link. Living demo: the matrix-grid gallery entry passes `backHref` / `backLabel`.
- **Consumer:** optional. controlling-app's planset editor can move its hand-placed link out of `subtitle` into `backHref` / `backLabel`.
- **Breaking:** no. A matrix-grid page without the props renders unchanged.

## v0.29.0

- **Added:** `inspector` slot on `MatrixGridShell` (`matrix-grid` contract v3.6, MANIFEST 3.6). A selection-driven, non-modal panel for the select → tune → next-line job: docked at ~480px beside the grid from `md` (no backdrop; the grid narrows and stays clickable, a click on another cell re-roots the open panel), the full-screen overlay on phone. The consumer owns `selection` (`{ rowId, columnKey }`) and `onSelectionChange`; the panel carries prev / next (rows, keeping the column), close and Escape. `onBeforeSelect(next, current)` — `boolean | Promise<boolean>` — guards every switch; omitted, switches are immediate. The shell owns no save model. New exported types `MatrixInspectorProps`, `MatrixSelection`. Living demo: mode "inspector" in the matrix-grid gallery entry (draft-with-apply body with a discard guard). `check:viewports` checks the inspector at the device triad.
- **Consumer:** none required. controlling-app's planset `LinePanel` and planung `InspektorDrawer` can drop their `Sheet`s (and the local `InspectorDock` / `DockLayout` draft) for `inspector` on their grid's `MatrixGridShell`.
- **Breaking:** no. Without `inspector` the shell renders unchanged (the scroll box gains `min-w-0 flex-1`, inert outside a flex row).

## v0.28.1

- **Fixed:** `DetailOverviewShell layout="rail"` rendered `references` above stats and content below `lg` (summary and references shared one rail block ahead of main). The rail now dissolves below `lg` and `references` sorts last, so the narrow order is the contract's `header → summary → stats → content → references`. One mount per slot; the wide-viewport rail (sticky, foot clamp, inset hairlines) and `layout="vertical"` are unchanged. MANIFEST `detail-overview` 4.6; the contract already states the narrow order, so its version (4.3) is unchanged.
- **Consumer:** none. Rail pages that pass `references` now show them at the page end on phones.
- **Breaking:** no.

## v0.28.0

- **Added:** enrichment affordances on `KeyValueRow` (`detail-overview` contract v4.3, MANIFEST 4.5). `provenance` (`{ source, id?, date?, via?, cost? }`) renders a compact source chip beside the value; the full provenance opens in a popover on click, tap or keyboard. `alternatives` (`{ value, provenance? }[]`) keeps the row's value as the winning claim, adds a conflict marker, and lists every claim with its source in the same popover pattern. `missing` (`true | { reason? }`) renders a dashed, muted marker distinct from a real value and from `"—"`, with the reason when given. `labels` carries the copy (`missing`, `contested`, `source`; English defaults). New types `KeyValueProvenance`, `KeyValueClaim`, `KeyValueRowLabels`. `value` is now optional (omit it with `missing`). Living demo: section "Data & sources" in the nested detail-overview gallery entry.
- **Consumer:** none required. hk-sales-agent's Firmenakte ledger ("Daten & Quellen", "Lücken & Konflikte") can drop its hand-rolled source lines, stacked claims and "Fehlt" rows for these props.
- **Breaking:** no. A row with only `label` / `value` / `block` renders byte-identical markup.

## v0.27.0

- **Added:** `lint-design`'s `pageShell` rule accepts `AuthCard` as the shell of an off-app centered-card page (sign-in, not-authorized, 404). A page passes when it imports `AuthCard` from `design-baseline/layout` or `@/components/layout/AuthCard`, imports no `AppShell`, and imports no `PageFrame` (still an error). No new archetype; `AuthCard` stays a layout primitive.
- **Consumer:** remove the `grandfathered` entries of `AuthCard`-only pages from `_adherence.json` once you refresh the script (the ratchet reports them as stale): controlling-app `login/page.tsx` and `not-authorized/page.tsx`; brickshop-manager `src/pages/Auth.tsx`, `src/pages/NotFound.tsx` and `src/pages/public/SharedListGate.tsx`.
- **Breaking:** no. Pages that passed before still pass.

## v0.26.0

- **Added:** slide-deck variant of `print-statement` (contract v1.1, MANIFEST 1.1). `PrintStatementShell` takes `pageSize="none"` — no `@page` rule and no table-only print rules, so a body with its own page rule (a fixed 1280x720 deck, one slide per sheet) owns page size and margin — and `hideHeader`, which keeps the title in the DOM for assistive tech but takes the header out of the screen and print layout, so the deck's cover slide starts page 1. Toolbar, early states and once-only auto print are unchanged. Living demo: Mode "Slide deck" in the print-statement gallery entry.
- **Consumer:** none required. controlling-app's `print/bankenreporting` and `print/internal-reporting` deck routes can move onto `PrintStatementShell pageSize="none" hideHeader`.
- **Breaking:** no. Additive; defaults (`a4-landscape`, header shown) render unchanged.

## v0.25.0

- **Added:** back link to the parent page on the four list/table-style full-frame shells — `GroupedListShell` (contract v4.1, MANIFEST 4.4), `FeedShell` and `FeedMasterDetailShell` (contract v2.3, MANIFEST 3.8), `BoardShell` (contract v3.1, MANIFEST 3.4), and `StatementWithFiltersShell` (contract v2.5, MANIFEST 2.7). Each now takes `backHref` / `backLabel`, with `renderBackLink` injecting the router link — same three props, same names as `detail-overview`, `form-page` and `list-with-detail` (v0.24.0). Layer 3 (page header) lists them as an allowed variation: "back to the parent page". The remaining shells (`settings-table`, `matrix-grid`, `calendar`, `analytics-dashboard`, `structure-builder`) sit at top-level routes and are unchanged until a consumer page under a parent needs one.
- **Consumer:** none required — the props are optional; a shell without `backHref` renders no back link (unchanged). A list/table-style page that sits under a parent and renders `PageFrame` alone (the motivating case: hk-sales-agent list pages under a parent route) can switch to the shell with `backHref=…` and keep its back link while passing the `pageShell` lint rule.
- **Breaking:** no. Additive; no breaking change. `PageShellFrameProps` is unchanged, so the `TakesEveryFrameSlot` gate (`page-shell-frame-slots.test.tsx`) stays green for every shell.

## v0.24.0

- **Added:** back link to the parent page on the `list-with-detail` shell (contract v4.4, MANIFEST 4.7). `ListWithDetailShell` now takes `backHref` / `backLabel`, with `renderBackLink` injecting the router link — same three props, same names as `detail-overview` and `form-page`. Layer 3 (page header) lists them as an allowed variation: "back to the parent page".
- **Consumer:** none required — the props are optional; a shell without `backHref` renders no back link (unchanged). A list page that sits under a parent and renders `PageFrame` alone (hk-sales-agent's suchprofile list, Trefferliste, Export-Liste, Suchlauf-Liste) can switch to `ListWithDetailShell backHref=…` and keep its back link while passing the `pageShell` lint rule.
- **Breaking:** no. Additive; no breaking change.

## v0.23.2

- **Changed:** three source comments (`NestedPageHeading`, `StatTileRow`, `DashboardWidget`) cited RULES.md "hard rule 12" for appearance locality; it is rule 10. Comment text only.
- **Consumer:** none.
- **Breaking:** no.

## v0.23.1

- **Changed:** `PLAYWRIGHT_IMAGE` (`design-baseline/testing/docker`) is pinned by `@sha256` digest instead of the mutable `-noble` tag, and the `screenshots` CI job uses the same ref. `design-baseline-playwright` mounts the project's `.git` read-only, so container code cannot plant git hooks that run on the host. `docker.test.ts` fails if the digest in `docker.mjs`, `check.yml` and `docs/STYLE.md` differ.
- **Consumer:** none required. A consumer workflow that names the image tag itself should use `PLAYWRIGHT_IMAGE`'s `@sha256` ref. Bumping `PLAYWRIGHT_VERSION` now means re-resolving the digest (`docs/PACKAGE.md`).
- **Breaking:** no.

## v0.23.0

- **Added:** archetype `Sb` (`structure-builder`, page kind), exported from `design-baseline/archetypes/structure-builder`. `StructureBuilderShell` is the page that edits a hierarchical structure against a palette of items to place: the template list plus "New" / "Clone" in the toolbar band, "Version history" (a side sheet holding the `history` content) and the deferred-bulk-save "Save" in the header, an "Unsaved changes" badge while `dirty`, and a body of the tree beside an aside holding the palette and the `coverage` check (`{ unplaced, duplicates? }`). `isLoading` / `error` / `isEmpty` replace the body; error wins over loading. `StructureTree` is the keyboard-operable WAI-ARIA tree (Alt+Arrow Up/Down reorders, Alt+Right indents into the line above, Alt+Left outdents; moves are announced) with native HTML5 pointer drag and palette drops (`STRUCTURE_PALETTE_TYPE`). Pure helpers `moveNode`, `insertNode`, `findNode`, `findPosition`, `keyboardTarget`, `dropTarget`. No DnD dependency. Contract: `docs/archetypes/structure-builder.md`; ADR-0012; scaffold with `design-baseline new-page structure-builder <Name>`.
- **Added:** label keys `structureNew`, `structureClone`, `structureHistory`, `structureTree`, `structureEmpty`, `structureMoveHint`, `structureMoved`, `structurePlace`, `unsavedChanges`, `coverageComplete`, `coverageUnplaced`, `coverageDuplicates` (`BaselineLabels`, En + De).
- **Consumer:** none required. controlling-app can move `workspace/pnl-builder` onto `StructureBuilderShell` (its `EditableReport` may stay the tree if it meets the contract's keyboard rule) and drop it from its grandfathered page-shape list; `bs-builder` unblocks. A custom `BaselineLabels` object must add the new keys.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add the keys above).

## v0.22.1

- **Changed:** the `pageShell` lint hint (`scripts/lint-design.mjs`) and `docs/RULES.md` rule 12 / `docs/PACKAGE.md` now say an agent never adds the `// archetype-gap:` waiver; only the operator ships a waived page, by merging it by hand. The old "approval recorded in the PR body" wording was forgeable. Wording only; waiver matching, severity and the grandfather ratchet are unchanged.
- **Consumer:** none required. Refresh a vendored `lint-design.mjs` to see the new hint. Agent skills that still say approval is recorded in the PR body (e.g. `choosing-a-page-archetype`) should be reworded the same way.
- **Breaking:** no.

## v0.22.0

- **Added:** analytics-dashboard (G) **edit mode** (contract v4.2, MANIFEST 4.4, ADR-0011) for pages that edit a dashboard's tile layout. `DashboardTitleEditor` is the inline rename passed as the shell's `title` (Enter / save button saves, Escape cancels, blur saves; a rejected `onRename` keeps it open). `DashboardWidget` takes an optional `edit` object (`name`, `index`, `count`, `onMove(from, to)`, `onConfigure`, `onRemove`): the cell gains move earlier / move later / configure / remove buttons named after the tile (keyboard-operable reorder) and becomes a native drag-and-drop source and target. `DashboardAssignmentList` is the assignment checklist after the grid (`targets` with `assigned` / `pending`, `onToggle`). The tile config dialog stays consumer-owned; it sets the tile's kind, and `span` is still derived by the Layer 6 keying rule.
- **Added:** label keys `rename`, `configureNamed`, `removeNamed`, `moveEarlier`, `moveLater` (`BaselineLabels`, En + De).
- **Added:** `npm run check:viewports` also checks analytics-dashboard in edit mode at the device triad.
- **Consumer:** none required. controlling-app can move `admin/dashboard-templates/[id]` (and the layout-unlocked `workspace/dashboard`) onto `design-baseline/archetypes/analytics-dashboard` and drop the template editor from the `page-requires-archetype-shell` grandfathered list; `@dnd-kit` sortable lists of tiles go. A custom `BaselineLabels` object must add the five new keys.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add the five keys).

## v0.21.0

- **Added:** archetype `Pr` (`print-statement`, page kind), exported from `design-baseline/archetypes/print-statement`. `PrintStatementShell` is the print-only statement route: no app chrome, a screen-only toolbar (hint + "Print / Save as PDF", hidden under print media), the document `title` / `subtitle` / `meta` header, and an unbounded body whose table header rows repeat on every printed page. `pageSize` (`"a4-landscape"` default, `"a4-portrait"`) emits the `@page` rule with a 12 mm margin. `isLoading` / `error` / `onRetry` replace the whole document, so no print action is offered for a partial statement. `autoPrint` (default `true`) opens the print dialog once, `PRINT_DELAY_MS` after the first ready render. Contract: `docs/archetypes/print-statement.md`; scaffold with `design-baseline new-page print-statement <Name>`.
- **Added:** the `printHint` / `printAction` label keys (`BaselineLabels`, En + De).
- **Added:** `npm run check:viewports` also checks `print-statement` under print media (toolbar hidden, `@page` A4 landscape / 12 mm).
- **Consumer:** none required. controlling-app can move its eight `app/print/*` routes onto `PrintStatementShell` and delete `PrintPageShell` and `useAutoPrint`; each `Print*View` drops its own `<h1>` header into the shell's `title` / `subtitle` / `meta`. A custom `BaselineLabels` object must add `printHint` and `printAction`.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add `printHint`, `printAction`).

## v0.20.2

- **Changed:** `zod` floor raised to `^4.6.7` (GHSA-mrhx-c7xc-m3w5, memory exhaustion validating oversized collections); donor-dev toolchain (`vite`, `vitest`, `react-router-dom`) and transitive advisories patched in the lockfile.
- **Consumer:** none required beyond installing; the `zod` range now excludes vulnerable versions, so a consumer lockfile pinned below 4.6.6 will be bumped.
- **Breaking:** no.

## v0.20.1

- **Changed:** the `pageShell` lint hint and `docs/RULES.md` rule 12 / `docs/PACKAGE.md` now say the `// archetype-gap: <ticket-slug>` waiver requires explicit operator approval to ship before the gap closes, recorded in the PR body; otherwise page work stops and the page ticket is blocked on the gap ticket. Wording only: matching, severity and the grandfather ratchet are unchanged.
- **Consumer:** none required. Update the pin to see the new hint text.
- **Breaking:** no.

## v0.20.0

- **Added:** archetype `Cb` (`raw-combobox`, component kind), exported from `design-baseline/archetypes/raw-combobox`. `ComboboxField` is the searchable sibling of `SelectField`: label + trigger + popover search list with groups, keyboard (arrows / Enter / Escape, typing filters) and combobox/listbox ARIA, on the shared field frame (hint, error, required). Options are `{ value, label, group?, keywords?, disabled? }` data. Async: pass `onSearch` (and `loading`) and the caller owns filtering. Contract: `docs/archetypes/raw-combobox.md`.
- **Added:** `selectTriggerVariants` is exported from `design-baseline/ui/select`; the `noResults` label key (`BaselineLabels`, En "No results." / De "Keine Treffer.").
- **Added:** lint rule `hand-rolled-combobox` (`handRolledCombobox: true`, `warn`) — flags a picker built from local open + search state filtering an options list with its own keyboard / outside-click handling (`docs/PACKAGE.md` gate 2).
- **Consumer:** none required. To adopt, add the `hand-rolled-combobox` rule to your `_adherence.json` and replace flagged pickers with `ComboboxField` (controlling-app `AccountCombobox` first). A custom `BaselineLabels` object must add `noResults`.
- **Breaking:** no, unless you build a full `BaselineLabels` object by hand (add `noResults`).

## v0.19.0

- **Added:** `design-baseline/testing/invariants`, the `check:viewports` layout invariants as a Playwright helper.
  - `assertPageInvariants(page, device, options?)` throws, listing every failure, and returns the known-gap warnings. `checkPageInvariants` returns `{ failures, knownGaps }`. `TAP_TARGET_MIN` is 44.
  - The checks: no sideways scroll; nothing cut off at the viewport edge; one-row desktop toolbar; phone filters in the filter sheet; phone nav (BottomNav or sidebar sheet); 44pt phone tap targets; and the edge-tap overlap probe. With the options `column` / `fullBleed` it also checks the content column.
  - Each problem carries a code (`overflow`, `clipped`, `column`, `fullBleed`, `toolbarRows`, `phoneToolbar`, `phoneNav`, `tapTargets`, `tapOverlap`). `options.knownGaps: { <code>: "<ticket-slug>" }` downgrades that code to a reported warning.
- **Donor:** `check:viewports` now calls the export, so there is one implementation. Its results are unchanged.
- **Consumer:** in your Playwright suite, call `await assertPageInvariants(page, devices.<name>)` per page and device, after the page settles (`docs/PACKAGE.md` gate 3). Don't port the checks.
- **Breaking:** no.

## v0.18.0

- **Added:** `design-baseline/testing/docker`: `PLAYWRIGHT_VERSION` (1.63.0), `PLAYWRIGHT_IMAGE` (`mcr.microsoft.com/playwright:v1.63.0-noble`), `inPlaywrightImage()` and `assertInPlaywrightImage()`. The assert throws outside that image, or when the installed Playwright version is not exactly that one.
- **Added:** the `design-baseline-playwright` bin. `npx design-baseline-playwright <command>` runs any command inside the pinned image, with the project mounted and a Linux `node_modules` kept on a named volume.
- **Donor:** pixel baselines for every `kind: "page"` archetype at the device triad, 45 PNGs under `tests/screenshots/`. `npm run screenshots` compares them and `npm run screenshots:update` regenerates them, both only inside the image. CI gains a `screenshots` job in the same image. `@playwright/test` and `playwright-core` are pinned exactly.
- **Consumer:** to add gate 3, follow `docs/PACKAGE.md` "Gate 3 setup": pin `@playwright/test` exactly, use `playwrightProjects` plus `assertInPlaywrightImage()`, and run through `npx design-baseline-playwright`. No change is needed otherwise.
- **Breaking:** no.

## v0.17.0

- **Changed (consumer-visible):** phones are touch by default. An `AppShell` (or `ControlDensityProvider`) with no `density` prop resolves to touch below `md`, so on phones every control without an explicit size takes the 44pt `lg` step. Desktop renders are unchanged. An explicit `density` wins at every width.
- **Added:** `TOUCH_TARGET_CLASS` / `useTouchTarget()` (`design-baseline/ui/toolbar-band`). Under touch density this is a centred hit area of at least 44pt, an `::after`, around a box that keeps its size. It is applied to `Checkbox`, `Switch`, `Button` (so a className-shrunk `h-8` row-actions trigger still gets a 44pt target), `CollapsibleTrigger`, list-with-detail's sortable headers and `PageHeader`'s back link.
- **Added:** `TOUCH_TARGET_ROW_CLASS`, for flush siblings. Segmented pills and tab triggers get a real 44pt minimum width and a vertical-only hit area, so an edge tap never selects the neighbouring option.
- **Changed:** under touch, clickable matrix cells get a real 44pt height instead of an overlapping hit area. `SidebarTrigger` drops its 28px size and becomes a 44pt icon button.
- **Donor:** `check:viewports` now enforces 44pt phone tap targets. The `KNOWN_GAPS` entry is gone. A new edge-tap probe (`elementFromPoint` 1px inside each edge) fails when a tap reaches a neighbour's hit area. All 15 page archetypes pass at all three devices.
- **Consumer:** after re-pinning, check your phone screens; controls are taller. To keep the old 36px phone controls, pass `density="default"` to `AppShell`. Give your own small tap targets `useTouchTarget()`.
- **Breaking:** no API change. Phone layouts change visually.

## v0.16.0

- **Added:** `design-baseline/testing/devices`, the device triad every page is tested at: `desk27` (2560x1440, scale 1), `laptop14` (1512x982, scale 2), `phone` (390x844, scale 3, `isMobile`, `hasTouch`), plus `playwrightProjects` ready to spread into a Playwright config. Zero-dependency `.mjs` with types (STYLE.md "The device triad").
- **Added:** the toolbar band of `SurfaceFrame` and `PageFrame` carries `data-toolbar-band`, a stable hook for layout checks. Looks unchanged.
- **Donor:** `npm run check:viewports` replaces `check:desk-width`. It renders every `kind: "page"` archetype at the three devices in real Chrome, asserts the layout invariants (no sideways scroll, nothing cut off, column widths, one-row desktop toolbar, phone filters in the sheet, phone nav, 44px phone tap targets) and writes a contact sheet. It runs in CI. Phone tap targets are a known gap for now (`phone-tap-targets-touch-density-default`): reported, not failing.
- **Consumer:** replace hand-typed Playwright viewports (controlling-app 1440x900, hk-crm 1280x800) with `projects: playwrightProjects` from `design-baseline/testing/devices`.
- **Breaking:** no.

## v0.15.0

- **Added:** a `pageShell` rule type in `scripts/lint-design.mjs` (`docs/RULES.md` hard rule 12). Every file under the rule's `include` page glob must import a `kind: "page"` archetype shell from `design-baseline/archetypes/<slug>` or `@/components/archetypes/<slug>`. The slug list comes from the installed MANIFEST. A direct `PageFrame` import in a page file is an error. The one waiver is `// archetype-gap: <design-baseline ticket slug>`. `grandfathered` is a shrink-only list: a listed page that no longer violates, or no longer exists, is an error until its entry is removed. Each hit names the skill `choosing-a-page-archetype` and the no-fit path.
- **Added:** `scripts/lint-design.mjs` now ships in the package. Run it as `node node_modules/design-baseline/scripts/lint-design.mjs`.
- **Consumer:** to turn the gate on, add the rule to `_adherence.json` with your page glob and the list of current violators as `grandfathered` (`docs/PACKAGE.md`, "The page-shape rule"). Add the new-page line to `CLAUDE.md`. A vendored `scripts/lint-design.mjs` must be refreshed from the package before it understands `pageShell`. Configs without the rule behave exactly as before.
- **Breaking:** no. The rule is opt-in per consumer.

## v0.14.2

- **Fixed:** `FeedMasterDetailShell` below `@3xl`: selecting an item scrolls the detail pane (and its Back button) into view, and Back restores the list's scroll position and returns focus to the row that was opened, instead of dropping focus to `body`. Wide-surface behaviour is unchanged.
- **Consumer:** none required.
- **Breaking:** no.

## v0.14.1

- **Fixed:** `AppHeader` renders its `title` as a `<span>` (same classes), no longer an `<h1>`. The brand title sat beside every page's `PageHeader` `<h1>`, so each page had two h1s; the page title is the one h1 (ADR-0008). Looks unchanged.
- **Consumer:** none required. A test that finds the header title by `getByRole("heading")` should use `getByText`.
- **Breaking:** no API change; the header title leaves the heading outline.

## v0.14.0

- **Added:** `FeedMasterDetailShell` (`design-baseline/archetypes/feed-inbox`, archetype H v3.7, contract v2.2): the master-detail form of the feed page. The feed list sits beside the selected item's detail inside the one page surface (ADR-0008), with the same frame slots as `FeedShell` (`title`, `subtitle`, `badges`, `actions`, `toolbar`, `count`, ...). Props: `children` (the list pane), `detail` (the selected item's detail; nothing when none is selected), `emptyDetail` (required, fills the detail pane when nothing is selected), `onBack` (required, clears the selection), `empty` (replaces both panes when there are no items). Once the surface itself is `md` wide (48rem, a container query, not the viewport) the panes sit side by side and scroll independently; narrower, one column shows, and a selected detail carries a Back control that calls `onBack`. Checked in real Chrome against the gallery at 1440/1280 (split) and 1024/768/430 (swap, sidebar open at 1024 and 768).
- **Added:** `FeedItem` `selected` marks the item open in the detail pane (muted surface, `aria-current`).
- **Consumer:** brickshop-manager can replace its local `FeedShell mode="master-detail"` (`/activity`, `/messages`): `FeedShell.Filters` → `toolbar`, `FeedShell.List` → children, `FeedShell.Detail` → `detail`, `emptyDetail` stays, add `onBack` (the selection clear) and drop the page's own below-`md` back button. Single-pane `FeedShell` consumers change nothing.
- **Breaking:** no.

## v0.13.0

- **Added:** archetype `D3` (`settings-sections`, page kind), exported from `design-baseline/archetypes/settings-sections`. `SettingsSectionsShell` takes `title` / `subtitle` / `actions` (page verbs such as "Refresh" or "New template") and renders them once through `PageFrame`; its children are `SettingsSection`s stacked in the one surface, each with a required `title`, optional `description` / `actions`, and its own save at its foot (`onSave`, `saveLabel`, `isSaving`, `savingLabel`, `saveDisabled`). Contract: `docs/archetypes/settings-sections.md`; scaffold with `design-baseline new-page settings-sections <Name>`. `docs/CHOOSING-A-SURFACE.md` (v2.2) says when to pick it over `tabbed-settings`, `settings-table` and `form-page`; the adoption scan's `page-header-above-shell` signal now also co-occurs on `SettingsSectionsShell`.
- **Consumer:** none required. brickshop-manager can move its card-stack settings pages off the local `SettingsPageShell` + `PageHeader` onto this shell.
- **Breaking:** no.

## v0.12.2

- **Fixed:** a `PageFrame` inside a titled `SectionCard` (so also a titled `DetailSection`) draws no heading of its own, the same as inside a dialog or drawer since v0.12.1. The section's `SectionHeading` is the one heading; the frame renders its header actions (if any), toolbar band and body. The context is renamed `OverlayHostContext` → `HeadingHostContext` (`src/components/ui/heading-host.ts`, internal, not exported). Fixes a `MatrixGridShell` (archetype M v3.5, contract v3.3) placed in a titled detail section repeating the section title as a nested `h2`. An untitled `SectionCard` changes nothing.
- **Consumer:** a shell inside a titled section loses its duplicate heading on the version bump. Keep passing `title` (it is required).
- **Breaking:** no API change; visible change only for shells inside a titled section.

## v0.12.1

- **Fixed:** a `PageFrame` rendered inside a `DialogContent` or `SheetContent` no longer draws a page heading or a second raised surface. Dialogs and drawers are not pages (ADR-0008): their `DialogTitle` / `SheetTitle` is the one heading. Inside an overlay the frame renders only its header actions (if any), toolbar band and body; inner `SectionCard`s flatten as before. Derived from a new `OverlayHostContext` that both overlay contents set, never a prop. Fixes every shell built on `PageFrame` (e.g. `WizardShell`, archetype W v3.6, contract v2.2) hosted in a dialog showing its title twice, the second as a page `h1`.
- **Consumer:** dialog-hosted shells lose the duplicate heading on the version bump. `title` stays required; keep passing it. Put any `subtitle` text in the `DialogDescription`, since it no longer renders inside an overlay. Route-hosted pages are unchanged.
- **Breaking:** no API change; visible change only inside dialogs and sheets.

## v0.12.0

- **Changed:** `AuthCard` (`design-baseline/layout`) takes controlling-app's look as its fixed look: the icon, title and description are centered, and the icon sits in a 56px tinted circle. The title stays `text-lg` and the card `max-w-sm`.
- **Added:** required prop `purpose: "sign-in" | "denied" | "error"` (type `AuthCardPurpose`) keys the circle colour from what the screen is: `sign-in` = `bg-primary/10 text-primary`, `denied` = `bg-destructive/10 text-status-danger-fg`, `error` = `bg-muted text-muted-foreground`. Required, with no default, per RULES hard rule 10.
- **Consumer:** add `purpose` to every `AuthCard` on the pin bump. Off-app pages put the card on a `bg-muted/30` plane (the wrapper stays transparent). Call sites:
  - gebo-stock-kiosk `frontend/src/pages/SignIn.tsx` (two `AuthCard`s; pinned v0.9.3).
  - controlling-app `frontend/src/app/admin/users/page.tsx` and `frontend/src/app/settings/chart-colors/page.tsx` (`denied`; pinned v0.11.4).
  - controlling-app `/login` (`sign-in`) and `/not-authorized` (`denied`): replace the hand-built `rounded-full bg-*/10 p-3` markup with `AuthCard`.
- **Breaking:** yes. `purpose` is required, so existing call sites fail typecheck until they pass it.

## v0.11.8

- **Fixed:** `DetailOverviewShell` (archetype C v4.4, contract v4.2) no longer pads its main body horizontally, in either `rail` or `vertical` layout (body wrapper `p-5` → `py-5`). Sections, stat tiles and key-value rows already own a `px-5` gutter, so the body pad doubled it. Main-column labels sat one gutter further in than rail and summary labels, and on a 430px phone a nested section started 20px inside the frame instead of at its edge. No prop: the contract states the single gutter as a rule (ADR-0004).
- **Consumer:** every page using the shell sees its main-column content move 20px outward on the version bump (sections now start at the frame edge; their labels line up with the rail's). Remove any local padding or negative-margin override added to counter the double inset (hk-sales-agent Firmenakte).
- **Breaking:** no API change (no prop added or removed, types unchanged), but a visible layout shift on every consumer. See Consumer.

## v0.11.7

- **Fixed:** `logger.debug` (`design-baseline/utils/logger`) printed nothing in Vite browser builds. Its dev gate was `typeof process !== "undefined" && ...`, but Vite replaces only the literal `process.env.NODE_ENV` text, so `typeof process` stayed `"undefined"`. The gate is now one shared `isDevBuild()` (`src/lib/env.ts`), also used by `ListWithDetailShell` and `SettingsTableShell`. Next.js was unaffected.
- **Consumer:** none; Vite dev builds now show `logger.debug` output, production stays silent.
- **Breaking:** no.

## v0.11.6

- **Added:** `FreeTextCell` (exported from `design-baseline/archetypes/list-with-detail`, archetype A v4.6, contract v4.3, ADR-0010 amendment). A table cell in the detail overlay that holds free text wraps inside a ~24ch–48ch band from `sm` up, instead of holding the row on one line and pushing the sheet to the ceiling. Unmarked cells keep `nowrap`. No `className`/`style`: it marks content, not a width.
- **Changed:** the dev overflow warning, when the detail contains a table, now says to mark free-text columns with `FreeTextCell` before escalating to a `detail-overview` route.
- **Consumer:** render description / long-value cells in detail tables with `FreeTextCell`. A detail that warned only because of such a column now fits as an overlay.
- **Breaking:** no.

## v0.11.5

- **Changed:** the `ListWithDetailShell` detail overlay (archetype A v4.5, contract v4.2) sizes to its content instead of a fixed 448px (ADR-0010). From `sm` up it is `min-content` wide, clamped between a 28rem floor (the old width) and a `100vw - 4rem` ceiling; table cells inside the detail stay on one line, so a wide table widens the sheet instead of scrolling sideways. Prose still wraps at the floor; a long `detailTitle` truncates and never widens it. Below `sm` the overlay stays full-screen.
- **Added:** a dev-only `console.warn` when the open detail still scrolls sideways at the ceiling (the body or a nested scroll container). It names the `detailTitle` and points at the escalation rule: that detail belongs on its own `detail-overview` route.
- **Consumer:** none required. Remove any cell-padding squeeze added to fit a 448px sheet (gebo-stock-kiosk #66). A detail that warns moves to its own route.
- **Breaking:** no.

## v0.11.4

- **Fixed:** `PageFrame` desktop band wraps `viewSwitch` in a `max-w-full shrink-0 overflow-x-auto` slot (`data-view-switch`), so tabs wider than the band scroll instead of being clipped at the card edge; a crowded band scrolls rather than squeezing the switch.
- **Consumer:** none; re-check pages whose view switch was cut off.
- **Breaking:** no.

## v0.11.3

- **Changed:** `Calendar` follows `AppShell density="touch"`: nav buttons and day cells (and weekday headers) lift from 28/36pt to 44pt (`h-11 w-11`). 7 x 44pt plus padding is 332pt, so the grid still fits a phone.
- **Consumer:** none required; calendars inside a touch-density shell grow on the version bump. Without density they are unchanged.
- **Breaking:** no.

## v0.11.2

- **Changed:** `StatementWithFiltersShell` (archetype F v2.4) is now full-bleed (ADR-0007 amendment 2026-10-12). It drops the centred 1180px content column and takes the whole desk, so a twelve-month statement plus total fits a 14" laptop without horizontal scroll. Nested in another raised surface it stays in the column, like the other full-bleed shells.
- **Consumer:** none required; pages using the shell widen on the version bump (controlling-app P&L and balance sheet).
- **Breaking:** no.

## v0.11.1

- **Fixed:** `AppHeader` no longer widens the page past the viewport on phones. The row and every slot (`title`, `center`, `right`) now shrink (`min-w-0`, `title` truncates, `right` loses `flex-shrink-0`), and the header contains its inline size (`contain: inline-size`), so long content cannot widen an ancestor that lacks `min-w-0`. From `sm` up the `center` slot keeps an 8rem floor, so a long title cannot collapse it.
- **Added:** optional `AppHeader` input `user?: { email, onSignOut }`: below `sm` an account menu holds the email and sign-out, from `sm` up they render inline (email truncated). New labels `userMenu` / `signOut`; `AppHeaderUser` exported.
- **Consumer:** controlling-app can pass `user` instead of building the email and sign-out in `right`. Consumers that pass no `user` are unchanged from `sm` up.
- **Breaking:** no.

## v0.11.0

- **Added:** two exports on `design-baseline/archetypes/crud-dialog` (archetype J v3.10) so the footer can stay a pinned sibling of the body:
  - `CrudDialogSubmitOnEnter` is the hidden submit control for a dialog body's `<form>`. The footer's primary sits outside the form, so without it Enter submits nothing. Pass the primary's `isSubmitting` as `disabled` so a repeated Enter cannot double-submit.
  - `useCrudDialogFormReport` plus the `CrudDialogFooterReport` type is for a form island: a form that owns its `useForm` and its save. The form reports `submit` / `isSubmitting` / `isDeleting` / `onDelete` and its dirty flag up. The dialog keeps the report in `useState` and renders `CrudDialogFooter` from it.
- **Contract:** Layer 14 now forbids a form that renders its own footer inside the dialog body (radar candidate `crud-dialog-form-owns-footer`).
- **Consumer:** none required. To adopt:
  - hk-crm moves its five dialog-hosted forms that still return `FormPageActions` (holding, lookup, user, project-phase, service-assignment-renewal) onto the report hook, and swaps its local `use-crud-dialog-footer-report.ts` for the donor hook.
  - mistra swaps its local `CrudDialogSubmitOnEnter` for the donor export.
  - brickshop-manager adds `CrudDialogSubmitOnEnter` to its dialog forms; Enter submits nothing today.
- **Breaking:** no.

## v0.10.6

- **Changed:** archetype Sg (`segmented-toggle`) contract 1.1 → 1.2. It now records the second hand-roll idiom, a row of `Button`s whose `variant` flips on `mode === "x" ? "default" : "outline"` (or `"secondary"`), as drift that fails its keyboard and accessibility layers. It also allows the toggle inside a form or dialog section where the choice swaps the sub-form next to it. The gallery demo gains that form-section case. `SegmentedControl` is unchanged.
- **Consumer:** replace each `variant={mode === … ? "default" : "outline"}` button row with `SegmentedControl` (the `segmented-toggle-button-variant` scan signal finds them).
- **Breaking:** no.

## v0.10.5

- **Fixed:** a joined toolbar label (select, segmented control, toggle field, native field) no longer collapses to a one-letter stub (`V…`) in a crowded band: its floor is now its own text up to an 8rem cap (`JOINED_LABEL_CLASS`) instead of a 3rem track. Past the cap it ellipsizes; when the band cannot fit, it scrolls or collapses to the filter sheet as before. The sheet's 130px label column is unchanged.
- **Consumer:** a custom flex row that uses the exported `JOINED_LABEL_CLASS` no longer lets the label shrink below its text (≤8rem, `min-w-0` is gone) — size such rows for label floor + value, or the value overflows. Built-in controls need nothing.
- **Breaking:** no.

## v0.10.4

- **Fixed:** in `PageFrame`'s mobile filter sheet a long joined label (e.g. `Inhabergeführt`) wraps to at most two lines instead of truncating to `Inhabergef…`; the shared 130px label column is unchanged, so label cells stay aligned. The desktop band still ellipsizes.
- **Consumer:** none.
- **Breaking:** no.

## v0.10.3

- **Fixed:** `HeadingRow` (shared by `PageHeader`, `NestedPageHeading` and every shell through `PageFrame`) now stacks below `sm` — title and subtitle keep the full row width with the actions wrapping beneath — instead of squeezing the title into a one-word-per-line column beside the actions on phones. From `sm` up the row is unchanged.
- **Consumer:** none required; drop any local phone workaround for the header row (controlling-app).
- **Breaking:** no.

## v0.10.2

- **Added:** `FieldGroup` (archetype I, `design-baseline/archetypes/raw-input`, v1.6) — the group caption for several controls (checkbox list, radio set, toggle row, line-item editor): `<fieldset>` + `<legend>` in the field-label style, with the shared hint/error lines linked via `aria-describedby`; `disabled` disables every child natively. Shared `RequiredMarker` exported from `archetypes/shared`. Contract rule (raw-input L11): a label element names exactly one control — a caption over a group is a legend, over a read-only value a key/value term.
- **Scan:** the `raw-input-label-missing-htmlfor` signal now exempts `<Label id=…>` (an `aria-labelledby` target — correct wiring for group/button controls), cutting false positives (fleet: 34 → 21 files).
- **Consumer:** replace a bare `<Label>Topics</Label>` above a group of controls with `<FieldGroup label="Topics">…</FieldGroup>`; a bare `<Label>` beside a `Select`/`Textarea` becomes `SelectField`/`TextareaField`.
- **Breaking:** no.

## v0.10.1

- **Fixed:** `scripts/scan-adoption-quality.mjs` and `docs/audit-signals.json` were missing from the published tarball, so the documented consumer command could not run. Both now ship, and the script's default signals file resolves beside the script itself (not under the consumer's `--root`); `--signals` still overrides. New `verify:exports` invariant 10 fails when either file drops out of `files`.
- **Consumer:** brickshop-manager can run `node node_modules/design-baseline/scripts/scan-adoption-quality.mjs` again, with no vendored signals file.
- **Breaking:** no.

## v0.10.0

- **Added:** archetype `N` (`native-browser-dialog`, component kind), exported from `design-baseline/archetypes/native-browser-dialog`. It is the in-app replacement for `window.alert` / `confirm` / `prompt`. `useConfirm()` returns `{ askConfirm, dialog }`, where `askConfirm` resolves `boolean`; it renders the shared `ConfirmationDialog`, and `destructive` (default `true`) sets the tone. `usePrompt()` returns `{ askPrompt, dialog }`, where `askPrompt` resolves the trimmed value or `null`; it is a single-field `Dialog` whose form submits on Enter. Replace `alert` with the `sonner` toast. Contract: `docs/archetypes/native-browser-dialog.md`.
- **Consumer:** none required. To migrate a site the `native-browser-dialog` audit signal flags: brickshop-manager can replace its local `useDiscardConfirm` and native confirms, and controlling-app its local `useConfirm` plus its 3 `window.prompt` flows.
- **Breaking:** no.

## v0.9.3

- **Fixed:** `SearchInput` inside a `PageFrame` toolbar band now has a `14rem` minimum width, so a crowded band scrolls instead of clipping the placeholder. New optional `minWidth` prop overrides the floor. Outside a band the render is unchanged. Documented in STYLE.md "Toolbar field labels".
- **Consumer:** mistra drops its `[&>div:first-child]:min-w-[14rem]` hack.
- **Breaking:** no.

## v0.9.2

- **Fixed:** a joined toolbar label (`SelectTrigger` / `SelectField`, `SegmentedControl`, `ToggleField`, `NativeField` with `label` in a `PageFrame` band) now shrinks and ellipsizes before the control's value truncates (`Statu…`). A labelled control lays out as a grid (label column `minmax(3rem,auto)`, value columns at content width), so its minimum width is label floor + full value; `JOINED_LABEL_CLASS` is `min-w-0` + `shrink` + `overflow-hidden`; new `JoinedLabelText` (exported from `ui/toolbar-band`) provides the real ellipsis. The desktop band scrolls horizontally (focus rings preserved) instead of overflowing; the mobile filter sheet's 130px label column is unchanged.
- **Width rule:** a width class (`w-28`, `w-40`, …) on a joined `NativeField` / labelled `SelectField` / `SelectTrigger` / `SegmentedControl` / `ToggleField` sets the WHOLE box (label + control): inside it (a plain flex row) the label keeps its content width, shrinks first, then the value truncates; surplus goes to the value, and the box does not shrink in a crowded band. Without one, the control is content-sized and floors at label floor + full value, so a labelled control with a consumer `w-*` class now honours that width instead of growing past it (documented in STYLE.md "Toolbar field labels"). New `hasWidthClass` helper in `ui/toolbar-band`; `SelectTrigger` gains an optional `fixedWidth` prop.
- **Consumer:** none required. A custom joined label built from `JOINED_LABEL_CLASS` now shrinks and clips its text (no overlap onto the value); wrap the text in `JoinedLabelText` to get the ellipsis. New `npm run check:joined-label` (real Chrome) guards the behaviour.
- **Breaking:** no.

## v0.9.1

- **Changed:** under `AppShell density="touch"` (or `ControlDensityProvider`), `Button` with explicit `size="icon"` or `"icon-sm"` now renders `icon-lg` (`h-11 w-11`, 44pt), as do `PaginationLink` and the `DialogContent`/`SheetContent` close button. Unchanged without the setting.
- **Consumer:** none required; touch apps drop per-call-site `size="icon-lg"`.
- **Breaking:** no.

## v0.9.0

- **Added:** `AppShell density="touch"` (and the exported `ControlDensityProvider` / `useControlSize` from `ui/toolbar-band`, for apps without `AppShell`) resolves every control that takes no explicit `size` to the `lg` step (44pt): `Button`, `SelectTrigger`, `Input`, `SearchInput` (clear button is a 44pt target), `SegmentedControl`, `ToggleField`, `TabsList`/`TabsTrigger` and the `PageFrame` toolbar band. Density persists into dialogs, sheets and popovers. New `Button` step `icon-lg` (`h-11 w-11`).
- **Consumer:** none required; without the setting every render is unchanged. A touch app drops its per-call-site `size="lg"`.
- **Breaking:** no.

## v0.8.3

- **Changed:** the desktop `PageFrame` toolbar band is one row of at most 4 scoping fields (`MAX_INLINE_FIELDS`); fields past the cap collapse into the filter sheet (Filter button + `filterCount`/`onResetFilters`/`filterLabels`) instead of wrapping onto extra rows. `filterCount` should cover all filters (inline and sheet); `filterSummary` stays mobile-only.
- **Consumer:** a `toolbar` with more than 4 top-level fields now shows a Filter button on desktop (a visible behaviour change); pass `filterCount` / `onResetFilters` as on mobile.
- **Breaking:** no.

## v0.8.2

- **Changed:** `useLabels()` without a mounted `BaselineLabelsProvider` now resolves `labelsDe` when `<html lang>` starts with `de` (read after hydration; SSR stays English), else English. A provider still wins, per-call props (e.g. `PageFrame` `filterLabels`) still beat both. `labelsDe.filter` is now "Filtern".
- **Consumer:** none required; German pages with `<html lang="de">` lose the English fallbacks automatically. Class components reading `BaselineLabelsContext` directly do not get the lang fallback.
- **Breaking:** no.

## v0.8.1

- **Changed:** `KeyValueRow` default layout stacks label above a left-aligned, word-wrapping value below `md`; side-by-side right-aligned from `md` up. `block` unchanged. `MetricRow` checked at phone width and unaffected (label wraps via `min-w-0`, value is a short figure).
- **Consumer:** drop page-local phone-stacking wrappers around `KeyValueRow`.
## v0.8.0

- **Added:** `design-baseline/lib/labels` — `BaselineLabelsProvider`, `useLabels`, and the `labelsEn` / `labelsDe` presets. Every user-visible default string in `src/components/` (ui, layout, archetypes) now reads the provider; per-call props still win, and with no provider the English default renders unchanged. `StateView` gains `labels` (`loading` / `error` / `empty`) and `ErrorBoundary` gains `title` / `description` / `retryLabel` props.
- **Consumer:** optional. Wrap the app root in `<BaselineLabelsProvider labels={labelsDe}>` and delete any vendored copy of `state-view`, `error-boundary`, `search-input`, `confirmation-dialog`, `dialog` or `WizardStepper` kept only for German copy. Partial overrides are merged over English.
- **Breaking:** no.

## v0.7.1

- **Changed:** new adherence rule `bare-switch-in-toolbar` (`warn`) flags a bare `Switch` inside a `toolbar={…}` — the fixed 24px pill breaks the band's one height step; `ToggleField` is the replacement. `docs/PLACEMENT.md` names it in the red list.
- **Consumer:** replace the `Switch` with `ToggleField`; a Switch that genuinely belongs in a toolbar opts out with `// adherence-ok: bare-switch-in-toolbar — <reason>`.
- **Breaking:** no.

## v0.7.0

- **Changed:** new `ui/toggle-field` (`ToggleField`) — the on-ladder boolean toolbar filter. A pressed-state box at the band step (`size` `sm`/`default`/`lg`, or the band's step via `ToolbarSizeContext`) with an optional joined `label`; built on the existing Radix Switch, so `checked`/`onCheckedChange` and `role="switch"` carry over. `docs/STYLE.md` "Control heights" and "Toolbar field labels" name it as the owner.
- **Consumer:** optional. Replace a bare `<Switch>` + caption used as a filter in a `PageFrame` toolbar with `<ToggleField checked onCheckedChange>Show inactive</ToggleField>`.
- **Breaking:** no (additive; `Switch` unchanged).

## v0.6.8

- **Changed:** new adherence rule `page-tabs-in-toolbar` (`warn`) flags `Tabs` / `TabsList` / `SegmentedControl` inside a `toolbar={…}` — page-switching tabs belong in `viewSwitch`. `docs/PLACEMENT.md` v2.2 names the case in the slot table and red list.
- **Consumer:** move page-switching tabs from `toolbar` to `viewSwitch`; a tab group that genuinely scopes the body opts out with `// adherence-ok: page-tabs-in-toolbar — <reason>`.
- **Breaking:** no.

## v0.6.7

- **Changed:** the `PageFrame` mobile filter sheet now stacks fields one per row at full width even when the app wraps its toolbar fields in its own `flex` div (previously only direct children stretched, so nested joined selects stayed side by side and clipped at 430px). The shared `data-joined-label` column is unchanged.
- **Consumer:** none.
- **Breaking:** no.

## v0.6.6

- **Changed:** `Input` gains two size steps — `sm14` (`h-8` + `text-sm md:text-sm`, a 32px box with the row's 14px text) and `lg18` (`h-11` + `text-lg md:text-lg`, a 44px touch box displaying 18px figures). The step owns the text size, the way `sm`/`lg` own theirs; `docs/STYLE.md` "Control heights" table extended.
- **Consumer:** optional. Replace hand-rolled `className="text-sm md:text-sm"` on `size="sm"` inputs and `className="text-lg md:text-lg"` on `size="lg"` inputs with `size="sm14"` / `size="lg18"` — the un-prefixed pair is silently overridden at `md` by the step's own `md:` class.
- **Breaking:** no (additive `size` union values; existing steps unchanged).

## v0.6.5

- **Changed:** `Button` gains `size="inline"` (content-sized, no height or padding) and `size="icon-sm"` (`h-8 w-8` dense-row icon square).
- **Consumer:** optional. Replace `className="h-auto"` link/multi-line buttons with `size="inline"` and dense-row icon height overrides with `size="icon-sm"`.
- **Breaking:** no.

## v0.6.4

- **Changed:** new `formatFigure(value, kind, opts)` via the `./lib/format` export (de-DE, EUR defaults; U+2212 minus, em dash for missing values; `kind` is required, scale is never inferred). New `no-inline-number-format` lint rule (warn) flags inline `Intl.NumberFormat` / `.toLocaleString(` / `.toFixed(...)%`. Report, detail-overview and statement-with-filters demos migrated.
- **Consumer:** optional. Route figures through `formatFigure`; expect new lint warnings on inline number formatting.
- **Breaking:** no.

## v0.6.3

- **Changed:** new `PageShellFrameProps` type (exported from `layout`); all nine full-frame shells build their frame slots from it, so the v0.6.0 filter-sheet slots (`filterCount`, `filterSummary`, `onResetFilters`, `filterLabels`) now reach every shell, not only `statement-with-filters`. A gate test fails if a shell drops a shared slot.
- **Consumer:** none required. Pass the filter-sheet slots on any shell to get the mobile filter sheet.
- **Breaking:** no.

## v0.6.2

- **Changed:** label props for hardcoded English strings: `WizardShell` `backLabel`, `busyLabel`, `stepStateLabels`; `WizardStepper` `stateLabels`; `FeedItem` `unreadLabel`; `CrudDialogBody` `loadingLabel`. Defaults unchanged.
- **Consumer:** none required. Pass the props to localize.
- **Breaking:** no.

## v0.6.1

- **Changed:** `ListWithDetailShell` and `BoardShell` forward `viewOptions` / `count` to `PageFrame`'s View menu (previously dropped).
- **Consumer:** none required. Pass `viewOptions` / `count` to show them.
- **Breaking:** no.

## v0.6.0

- **Changed:** below `md`, the `PageFrame` toolbar band collapses to one row (Filter button with set-filter count, summary, View icon); the filters move into a bottom Sheet at the `lg` touch step. New `PageFrame` props `viewSwitch`, `filterCount`, `filterSummary`, `onResetFilters`, `filterLabels`. `statement-with-filters` 2.3 (Layer 11 reworded).
- **Consumer:** re-check mobile toolbars; pass `filterCount` / `filterSummary` / `onResetFilters` / `filterLabels` (German etc.) and move a view switch into `viewSwitch` so it stays outside the sheet.
- **Breaking:** no (mobile layout of toolbar filters changes).

## v0.5.1

- **Changed:** `Input` gains `size` (`sm` / `default` / `lg`) on the control-height ladder; `NativeField` threads it to the single-line control. `raw-input` 1.3. Default render unchanged.
- **Consumer:** optional. Drop `h-*` overrides on `Input` / `NativeField` and pass `size`.
- **Breaking:** no.

## v0.5.0

- **Changed:** one control-height ladder (`sm` `h-8` · `default` `h-9` · `lg` `h-11`) for `Button` / `SelectTrigger` / `Input` / `SearchInput` / `TabsList`; `SegmentedControl` takes `size`. `SelectField` / `NativeField` join their label to the box inside toolbar bands; `SelectTrigger label` / `SegmentedControl label` for bare controls.
- **Consumer:** delete `className` height overrides and pick a `size`; replace hand-rolled toolbar captions with `label`; pass `lg` where touch screens relied on `h-10` / `h-12` (`Button` `size="inline"` / `"icon-sm"` for the `h-auto` / dense-icon overrides arrive in v0.6.5, not here). See the two `v0.5.0` rows in `docs/PACKAGE.md`.
- **Breaking:** yes.
