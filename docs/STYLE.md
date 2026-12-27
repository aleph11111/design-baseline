# Style guide

The design-baseline defines a small, opinionated foundation: **shadcn/ui + Tailwind 4 + HSL CSS variables + a sidebar-and-header app shell**. Every project that starts from this baseline gets the same components, tokens, and layout shape — only the brand colors and the nav items differ.

## Tech stack

| Layer        | Choice                                                |
|--------------|-------------------------------------------------------|
| UI primitives | shadcn/ui (Radix + Tailwind) — see "Component inventory" below for the current count |
| Styling      | Tailwind CSS 4 (CSS-first config, no `tailwind.config.ts`) |
| Icons        | `lucide-react`                                        |
| Forms        | `react-hook-form` + `zod` (via shadcn `<Form>`)       |
| Toasts       | `sonner` (the only toast runtime)                     |
| Dark mode    | `.dark` class on `<html>` (use `next-themes` to drive)|
| Variants     | `class-variance-authority` (CVA) + `cn()`             |

Charts, data fetching, and auth are **not** in the baseline — pick per project.

## Design tokens

The re-skinnable tokens — the `:root` / `.dark` HSL triplets plus `--radius` — live in `src/styles/tokens.css`; the `@theme` roles those values map to live in the donor-owned `src/styles/tokens.layer.css`. Every shadcn component reads them via Tailwind utilities like `bg-background`, `text-foreground`, `border-input`. To re-skin: edit the HSL values in `:root` and `.dark` of `src/styles/tokens.css`; nothing else changes.

### Color roles

| Role                  | Default light             | Default dark              | Used for                              |
|-----------------------|---------------------------|---------------------------|---------------------------------------|
| `background`          | `0 0% 100%`               | `222.2 84% 4.9%`          | App background                        |
| `foreground`          | `222 22% 10%`             | `210 40% 98%`             | Body text                             |
| `primary`             | `222 70% 42%`             | `222 80% 68%`             | The one brand accent: primary action, active nav, progress/selection, focus ring |
| `secondary`           | `210 40% 96.1%`           | `217.2 32.6% 17.5%`       | Secondary buttons / pills             |
| `muted`               | `210 40% 96.1%`           | `217.2 32.6% 17.5%`       | Muted backgrounds, disabled rows      |
| `muted-foreground`    | `215.4 16.3% 42%`         | `215 20.2% 65.1%`         | Secondary text, helper text           |
| `accent`              | `210 40% 96.1%`           | `217.2 32.6% 17.5%`       | Hover states, subtle highlights       |
| `destructive`         | `0 84.2% 60.2%`           | `0 62.8% 30.6%`           | Errors, danger buttons                |
| `success`             | `142.4 71.8% 29.2%`       | `141.9 69.2% 58%`         | Positive status, confirmations        |
| `warning`             | `26 90.5% 37.1%`          | `43 96% 56%`              | Caution status, non-blocking problems |
| `border`              | `220 13% 91%`             | `217.2 32.6% 17.5%`       | Hairlines, card and divider edges     |
| `input`               | `218 16% 83%`             | `217.2 32.6% 17.5%`       | Field and outlined-button edges (darker than `border` so they show on white) |
| `sidebar-*`           | (separate palette)        | (separate palette)        | Sidebar text, hover, border (`-foreground`, `-accent*`, `-border`) |

**Fixed roles — declared in the layer, not in `tokens.css` (ADR-0007).** The layer
wires these straight to their source, so a brand-file declaration is dead (nothing
reads it) and the adoption-quality scan reports it (`brand-tokens-retired-role`):

| Role | Follows | Notes |
|------|---------|-------|
| `ring`, `sidebar-primary`, `sidebar-ring` (+ `sidebar-primary-foreground`) | `--primary` (`--primary-foreground`) | The focus ring and the sidebar accent are the brand accent — a blue ring on a teal brand is impossible. On a filled sidebar, `--sidebar-marker` replaces it ("Optional brand roles"). |
| `surface-sunken` / `surface-canvas` / `surface-raised` (`--db-surface-*`) | `color-mix` of `--background` / `--foreground` | See "Surfaces" below. `sidebar` = sunken, `card` = raised: the brand `--card` / `--sidebar-background` no longer exist. |
| `--db-content-max` | `1180px`; `1440px` / `1680px` on a wide desk | The page column (see "Spacing & rhythm"). |
| `--db-document-max` | `896px`, no wide-desk steps | The document column: `AppShell`'s column when it holds a `DOCUMENT_COLUMN_CLASS` shell (`transaction-document`; ADR-0015). |
| `text-display-title` / `text-display-stat` | `30px` / `34px` | The display step (`@theme --text-display-*`), consumed by `PageHeader` / `StatTile` (the stat step under touch density only; the compact step uses 24px, ADR-0017). |
| `chart-1` | `--primary` | The first series is the brand accent. |
| `chart-2` … `chart-6` (`--db-chart-*`) | donor hues, per theme | The fixed series order — see "Chart palette" below. |

`--db-` is donor-reserved: a brand `tokens.css` declaring any `--db-*` is a scan hit.

**Optional brand roles — the project's character (ADR-0020).** The layer reads these
with today's look as the fallback, so a project that sets none sees no change. Set a
colour role in `:root` and `.dark`, or in neither: a `:root` value alone also reaches
the dark theme.

| Role | Value | Unset | Paints |
|------|-------|-------|--------|
| `--brand-canvas` | complete CSS colour | the canvas step; `--background` for the header slot and the phone surface | The page behind the cards (`surface-canvas`, `surface-page`) |
| `--brand-chrome` | complete CSS colour | the sunken step | The sidebar surface. A dark chrome also needs `--sidebar-foreground`, `--sidebar-accent*`, `--sidebar-border` and the two roles below |
| `--sidebar-muted-foreground` / `--sidebar-marker` | HSL triplets | `--muted-foreground` / `--primary` | On the sidebar: group labels / the focus ring and a closed group holding the active page |
| `--attention` / `--attention-foreground` | HSL triplets | a `--primary` tint / `--card-foreground` | "Someone is needed here": the decision card and a decision task's header (`attention`, `attention-border`, `attention-foreground`) |
| `--brand-header` / `--brand-header-foreground` | HSL triplets | `--background` / `--foreground` | The phone surface's header: line, title row and, on `phone-status-overview`, the progress. Set both and the radius together |
| `--brand-header-radius` | length | `0px` | The lower corners of that header; also spaces the content under it |
| `--marker` | HSL triplet | `--primary` | The current step on a path (`marker`) |
| `--font-display` | font stack | `--font-sans` | The page title (both surfaces) and the headline number (`font-display`) |
| `--radius-surface` | length | `--radius` | Cards and framed surfaces (`rounded-surface`); controls keep `--radius` |

The adoption-quality scan accepts all of them. Contrast of the chosen colours is the
project's own check: 4.5:1 for text, on the canvas and on the chrome.

**Dark `--primary` follows the brand hue.** It stays brand-overridable (a dark
theme needs its own lightness) but must keep the light `--primary`'s hue (±10°) and
stay chromatic (saturation ≥ 30%) — the scan's `brand-tokens-dark-primary-off-hue`
compares the two triplets. The shadcn near-white slate dark primary fails both.

**Semantic status color — `success` / `warning` only, and there is no `info`.**
Any positive/caution state must route through these tokens (or a `<Badge>` /
`<Alert>` variant that does). Literal palette classes — `bg-green-500`,
`text-emerald-600`, `bg-amber-50` — are forbidden: they ignore the re-skin, and
because Tailwind's palette has no theme awareness they silently misrender in
dark mode. "Info" is **not** a fourth token: it maps to `--primary`, so an
informational alert or event chip re-skins with the brand like everything else.

Unlike `--destructive`, these two **flip lightness between themes** (dark base +
light text in `:root`; light base + dark text in `.dark`), matching how
`--primary` / `--secondary` / `--muted` / `--accent` already behave. That flip is
what lets one token pair serve both uses — `bg-success` as a solid chip *and*
`text-success` as an on-surface label — in either theme. A fixed-lightness token
can only ever be legible for one of the two. When tinting (`bg-success/15`), keep
the label on `text-foreground`: a colored `text-*` over a same-hue tint has
contrast in exactly one theme.

### Chart palette

Six series colours in a **fixed order** (ADR-0007 §8), declared in the layer: a
project neither reorders nor re-values them, and a brand `--chart-*` is dead
(the scan reports it). A chart library reads the roles as CSS variables —
`var(--color-chart-1)` … `var(--color-chart-6)` (`bg-chart-N` / `fill-chart-N` as
utilities) — never hex; a hex literal in a chart component's colour prop is the
`chart-hex-colour-prop` scan hit. Series 7+ fold into "Other" or small multiples,
never a generated hue.

| Role | Light | Dark | |
|------|-------|------|---|
| `chart-1` | `--primary` | `--primary` | brand accent |
| `chart-2` | `25 85% 28%` | `25 95% 34%` | rust |
| `chart-3` | `270 55% 64%` | `270 75% 55%` | violet |
| `chart-4` | `320 75% 49%` | `320 65% 43%` | magenta |
| `chart-5` | `50 85% 34%` | `50 95% 34%` | ochre |
| `chart-6` | `355 45% 61%` | `355 55% 64%` | rose |

**Why these hues.** `chart-1` is whatever the brand picks, so the five fixed hues
stay out of the families fleet brands use — teal, cyan, blue, slate, green (hue
120–240) — and alternate lightness (dark rust, light violet, mid magenta, …) so
neighbours differ in lightness, not hue alone, and survive colour-vision
deficiency.

**The check (2026-09-27).** Colour distance is ΔE in OKLab ×100; CVD is the worse
of protanopia and deuteranopia (Machado 2009, severity 1.0). Targets: ΔE ≥ 15 under
normal vision, CVD ΔE ≥ 8 (6–8 is a floor legal only with secondary encoding —
legend, direct labels), and ≥ 3:1 contrast against the surface.

| | Light | Dark |
|---|---|---|
| contrast vs raised / canvas (worst) | 3.49 / 3.23 (`chart-5`) | 3.01 / 3.27 (`chart-4`) |
| `chart-2..6`, all pairs — worst normal / CVD | 15.6 / 8.6 | 16.1 / 8.8 |
| series 1→6 adjacent, donor blue brand — normal / CVD | 15.6 / 8.7 | 16.6 / 8.8 |
| any brand vs any fixed hue — worst normal | 15.4 (green `142 70% 30%`) | 15.4 (slate `215 20% 65%`) |
| any brand vs any fixed hue — worst CVD | 6.6 (donor blue vs `chart-4`) | 7.8 (mistra teal vs `chart-6`) |

Brands checked: the donor blue (`222 70% 42%` / `222 80% 68%`), controlling-app
blue (`221 83% 53%`), mistra and hk-crm teal (`186–187 100% 25%`; dark `184 100% 33%`,
`187 70% 45%`), a slate (`215 25% 35%` / `215 20% 65%`) and a green
(`142 70% 30%` / `142 60% 50%`). Every pair clears the normal-vision floor; a brand
next to a non-adjacent series sits in the CVD floor band, so a chart with ≥ 2
series always carries a legend. A brand whose own `--primary` is low-chroma (slate,
the deep teals) reads greyer as `chart-1` than the fixed hues — that is the brand's
call, not a palette fault. Re-run the check when a slot changes.

### Radius

`--radius: 0.5rem` (8 px). `rounded-lg` = `--radius`, `rounded-md` = `--radius - 2px`, `rounded-sm` = `--radius - 4px`. Override `--radius` to re-skin (e.g. `0` for squared-corners, `0.25rem` for tight). Cards and framed surfaces use `rounded-surface` = `--radius-surface`, which equals `--radius` until a project sets it.

### Spacing & rhythm

The baseline uses Tailwind's 4 px scale. A handful of values carry consistent *meaning* across archetypes — pick by intent, not by eye. New archetypes should reuse these rather than introduce a fifth rhythm.

**Page inset — one owner: `AppShell`'s `<main>`.** The page inset (`p-4 md:p-12 xl:p-14` — 16px, 48px from `md`, 56px from `xl`) and the centred content column (`max-w-(--db-content-max)`: 1180px, widening to 1440px on a desk ≥1528px and 1680px on one ≥1768px, ADR-0007 amendment 2026-09-29) are applied **once**, by `AppShell`'s `<main>` (`AppShell.tsx`). The six working-surface archetypes — `matrix-grid`, `list-with-detail`, `kanban-board`, `calendar`, `statement-with-filters`, `editable-table` — render **full-bleed**: their shell root carries `FULL_BLEED_CLASS` (`layout/surface.ts`) and the column drops its max width when it contains one. Full-bleed is keyed by archetype, a closed set (ADR-0007 §1) — never a width prop at the call site. A document-column archetype (`transaction-document`) carries `DOCUMENT_COLUMN_CLASS` instead, and the column bounds itself to `--db-document-max` (896px, no wide-desk steps; ADR-0015) and `<main>`'s top inset drops to 16px (`has-[.db-document-column]:pt-4`) so the breadcrumb sits 16px under the app header; horizontal and bottom insets are unchanged. **No page, archetype shell, or section layout adds its own outer `px-6`/`py-6`** — doing so double-insets, and "who adds the padding" being a per-page decision is the #1 source of cross-app drift. A page's outer container carries only its vertical rhythm (`space-y-*`) and, for reading/entry archetypes, a `max-w-*` (left-aligned). This is consistency *by construction*: every page inside the shell inherits the same inset; there is nothing for a page author to get wrong or forget.

**Vertical rhythm** — `space-y-*` between stacked blocks:

| Token | px | Meaning | Used by |
|-------|----|---------|---------|
| `space-y-4` | 16 | Tight / intra-section — field groups within a form, a compact detail page, a tightly-coupled control+content pair | form-page (field groups), detail-overview (`compact`), matrix-grid (toolbar + grid) |
| `space-y-5` | 20 | Record-page section rhythm — between bounded `<DetailSection>`s (denser than a list page) | detail-overview (`default`) |
| `space-y-6` | 24 | Page rhythm — the default top-level stack: header band → content region | list-with-detail, grouped-list, settings-table, tabbed-settings, form-page (header → body) |
| `space-y-8` | 32 | Group separation — between whole titled groups, each its own card+table, that must read as distinct blocks | grouped-list (between sections) |

**Surface padding** — inside cards / sections / rows:

| Token | Used for |
|-------|----------|
| `px-4 py-3` | Card toolbar strip (the bordered control band atop a table card) |
| `px-5 pt-4 pb-3` | Card title inside the card padding (`<SectionCard>` / `<DetailSection>`, no ruled band, ADR-0016); the body under it is `px-5 pb-4` |
| `px-5 py-4` | Section content (non-flush `<DetailSection>`), stat tile |
| `px-5 py-2.5` | Ruled list row (`<KeyValueRow>`) |
| `px-6 py-4` | Dialog body (`<CrudDialogBody>`) |
| `p-6` | Report document body (`<ReportShell>`) — the paper-like inset of a bounded formal document; the one surface with equal padding on all sides |
| `px-2 py-2` | Dense grid cells (matrix-grid) — the one place padding tightens below `px-4` |

**Grid gaps:** `gap-6` between two-column form sections; `gap-4` for paired fields and dialog two-column bodies; `gap-2`/`gap-3` for inline control clusters.

### Control heights

Every box-shaped control sits on **one height ladder**, so controls placed side by side line up by construction:

| Step | Height | Text | Used for |
|------|--------|------|----------|
| `sm` | `h-8` (32px) | `text-xs` | Dense inner toolbars (a table card's own control strip), compact grids |
| `sm14` | `h-8` (32px) | `text-sm` | Compact inputs where the row's 14px text must fit the 32px box (Input only) |
| `default` | `h-9` (36px) | `text-sm` | Everything else — page toolbars, forms, dialogs, header actions |
| `lg` | `h-11` (44px) | `text-base` on fields | Touch layouts (the 44pt tap target; 16px field text keeps iOS from zooming) |
| `lg18` | `h-11` (44px) | `text-lg` | Touch-sized inputs that display larger figures (e.g. dimensions); the 18px stays on at every viewport (Input only) |

The owners are `Button` (`size`; `icon` is the square `h-9`, `icon-sm` the dense-row `sm` step `h-8 w-8`; `inline` is a content-sized case — no height, no padding, for table-row text links and multi-line content buttons — and never appears in a toolbar band, a band being one step by construction), `SelectTrigger` (`size`), `Input` (`size`; `sm14`/`lg18` pair a ladder height with a non-ladder text size — `NativeField` threads the step through), `SearchInput` (`inputSize`), `SegmentedControl` (`size`), `ToggleField` (`size` — the boolean filter, a pressed-state box; the bare `Switch` is a fixed 24px pill and never goes in a band) and `TabsList` (`h-9`; `TabsTrigger` follows it). **One band, one step:** every control in a toolbar band uses the same step — the `PageFrame` band's own View button is `default`, so its scoping controls are too. **Never** override a control's height with a `className` (`h-7`, `h-auto text-[10px]`, `h-9` on an `Input`): pick the step instead. The one sanctioned exception is an action inside a section title bar, sized to the bar (`SectionHeading` / `SectionCard` / `DetailSection` document it) — a title bar is not a toolbar band. A label, a status chip or a muted caption may sit beside the controls at its own size; a second *control* height in the same band is drift.

**App touch density.** Phones and touch tablets are touch by default: with no `density` set, `AppShell` (and `ControlDensityProvider` where there is no `AppShell`) resolves to touch below `md` or on a coarse primary pointer (`(pointer: coarse)`), and to the default step otherwise, so every page passes the phone and tablet devices' 44pt rule ("The devices") without a per-app opt-in. It reads `pointer`, not `any-pointer`: a touch laptop with a trackpad (and an iPad with one attached) reports a fine pointer and stays compact. An explicit `density` wins at every width — `density="touch"` is touch everywhere (a kiosk), `density="default"` keeps the 36px step on phones too. Under touch density every owner above resolves an unset `size` to `lg` — `Button`, `SelectTrigger`, `Input`, `SearchInput`, `SegmentedControl`, `ToggleField`, `TabsList` and the `PageFrame` band's View button — so a touch app sets one prop instead of `size="lg"` per call site. The sidebar follows the same density: `SidebarMenuButton` (its `default` and `sm` steps) and `SidebarMenuSubButton` rows lift to `h-11`, and the 16px `SidebarRail` drag strip is not rendered (the 44pt `SidebarTrigger` is the toggle). An explicit `size` wins, except `Button`'s `icon` and `icon-sm`, which lift to `icon-lg` (`h-11 w-11`) under touch so no icon square stays below 44pt (the `DialogContent`/`SheetContent` close button becomes a 44pt target too), and the compact steps: an explicit `sm` (and `Input`'s `sm14`) on `Button`, `SelectTrigger`, `Input`, `SearchInput` (`inputSize`), `SegmentedControl` and `ToggleField` lifts to `lg` under touch (`useTouchLift` in `ui/toolbar-band`), while an explicit `default` / `lg` / `lg18` stays; with no setting nothing changes. A box that must stay compact on a phone opts out by keeping its height through a `className` and taking the centred `TOUCH_TARGET_CLASS` / `useTouchTarget()` hit area below, as `Checkbox` does. Unlike the band's `ToolbarSizeContext`, the density is not reset by overlays: dialogs, sheets and popovers stay `lg`. On the `lg` step `SearchInput`'s clear button is a 44pt target. A control whose box must stay small — the 16px `Checkbox`, the 24px `Switch`, a `Button` a className shrinks (a row's `h-8` actions trigger), a `CollapsibleTrigger` disclosure line, a sortable header, the back link — gets a centred hit area of at least 44pt instead, an absolutely positioned `::after` (`TOUCH_TARGET_CLASS` / `useTouchTarget()` in `ui/toolbar-band`), so rows keep their size. The overhang must never reach a flush neighbour of the same kind, or an edge tap lands on the wrong target: flush pills and tab triggers take `TOUCH_TARGET_ROW_CLASS` (a real 44pt width, a hit area that grows only into the rail's padding), and flush grid cells (clickable matrix cells) take a real 44pt height. A consumer's own small tap target uses the same hooks under the same rule. The `transaction-document` lock popover trigger and `LedgerTable` figure input follow the same density key, not a breakpoint: a phone consumer rendering the archetype without `AppShell` mounts `ControlDensityProvider` (or `density="touch"`) for their 44pt targets, and `density="default"` opts out of them on purpose (pinned by `LedgerTable.touch.test.tsx`).

**Compact density step (ADR-0017).** Surfaces — not controls — run a compact step at every density but touch (`useCompactDensity()` in `ui/toolbar-band`); under touch (phones and coarse-pointer tablets by default, `density="touch"` anywhere) they keep the roomy step, and the control rules above are unchanged, so no control target drops below 44pt. Measured targets at the compact step: `Table` 13px body, `TableHead` `h-9 px-3`, `TableCell` `px-3 py-2`, `py-0.5` when the cell holds a button or input (~37–41px rows; touch: `text-sm`, `h-12`, `p-4`); `StatTile` `px-4 py-2` with a 24px value (~60px tile; touch: `px-5 py-4`, the 34px stat step); `KeyValueList`/`KeyValueRow` and `MetricList`/`MetricRow` unruled at `py-1` (~28px rows; touch: hairline rules, `py-2.5`). Chrome is compact at every density: `AppHeader` `h-12` (48px) without a repeated page title, `AppSidebar` one borderless `h-12` top row (brand mark + the `aboveNav` switcher, or the app name), kanban lanes without a tray and with a 6px card gap, and the toolbar band's Filter/View buttons `ghost`. A consumer override (`className` padding on a cell or tile) still merges, because the step is a density read, not a breakpoint class.

### Toolbar field labels

In a toolbar a field's label is **joined to the box**: a shaded cell fused to the control's left edge ("Scenario | Actuals ▾"), so every element in the band is one box of the band's height. A free-standing caption between boxes ("Scenario:" as loose text) or a label stacked above the control breaks that rhythm and is the drift this rule closes.

- `SelectField` and `NativeField` render joined **automatically** inside a `PageFrame` toolbar band (`ToolbarBandContext`, `ui/toolbar-band`) and stacked everywhere else — placement-derived, never a prop (ADR-0008 §1). Overlays end the band: a popover, menu, dialog or sheet opened from a toolbar control renders its fields stacked again.
- A bare `Select` takes `<SelectTrigger label="Scenario">`; a `SegmentedControl` takes `label="Indirekter Plan"`. The joined cell names the control for assistive tech and, on a select, opens it when clicked.
- Forms keep the stacked field (label above the control — "Shared content molecules" below). The joined label is a toolbar device only.
- A boolean filter ("Show inactive") is a `ToggleField`, never a bare `Switch`: one box of the band step that fills `bg-primary` when on. It takes the same optional `label="Status"` joined cell, and the sheet's `lg` step like every other control. It is a Switch underneath: `checked` / `onCheckedChange`, `role="switch"`.
- A field whose value names itself (a template picker showing "Standard BWA") needs no label at all.
- **Below `xl` (1280px) the band is the sheet band:** under `md` and also at touch tablets and narrow laptop windows (`xl` is viewport width, not the work surface), every `toolbar` field lives behind the Filter button — `ToolbarBand` switches on `useIsBelowXl` (`hooks/use-mobile`), so every `PageFrame` / `SettingsTableBody` band does, with no per-page opt-in. At `xl` and wider the desktop cap below applies unchanged.
- **Desktop cap:** a band is one row — at most **4 scoping fields inline** (the search box counts as one) (`MAX_INLINE_FIELDS` in `ToolbarBand`, counted over the `toolbar` slot's top-level children, fragments looked through). Fields past the cap collapse into the same filter sheet the phone band uses (Filter button, joined-label rows); the band never wraps onto a second row. Wrap several controls in one app `div` and they count as one field — don't use that to dodge the cap.
- **Search floor:** `SearchInput` in a band has a `14rem` minimum width (deterministic, never sized to the placeholder), so a crowded band scrolls instead of clipping the placeholder. Override with the `minWidth` prop (any CSS length) — never a consumer `className` selector. Outside a band the box is unchanged (`max-w-sm flex-1`, no floor).
- **Joined-label width rule:** inside a crowded band the **label yields first** (ellipsis, down to its text floor — the full text up to an 8rem cap, never a one-letter stub), then the control's value; a labelled control never shrinks below label floor + full value, so the band scrolls (`overflow-x-auto`, with `p-1`/`-m-1` room for focus rings) instead of clipping it. An **explicit width class** (`w-28`, `w-40`, …) on a joined field or labelled select sets the **whole box** (label + control): the label keeps its content width and gives way first (down to its text floor), then the value truncates; in a narrow box the label cap drops from 8rem to 60% of the box (never below ~4ch of text) so the value keeps room; surplus width goes to the value, never to the label cell — the box is exactly as wide as the class says and does not shrink in a crowded band, and an input column is never floored at the ~170px default input width. Content-sized (no width class) controls floor at label floor + the control's own width.
- **Content-fit select (the default for a band select):** a labelled select with **no width class** is as wide as label + its **widest option** — never the band's width, and the box does not resize when the selection changes. The trigger stacks every option label (and the placeholder) as invisible text in the value's grid cell: `SelectField` feeds them from its `options`; a bare trigger takes them as `<SelectTrigger label="Jahr" options={["2025", "2026 · A+B"]}>`. A **fixed width on a band select is the exception**: a guessed `w-*` truncates the longest option (`2026 ·…`) or wastes band width, so `lint:design` warns on it (`fixed-width-band-select`; a deliberate fixed box opts out with `// adherence-ok: fixed-width-band-select — <reason>`). **Band only:** content-fit is a band device; a labelled select outside a toolbar band (a form, a card) fills its row (`w-full`) and ignores `options` — forms keep the stacked field. **Narrow container:** a content-fit select never grows past its container (`max-w-full`): when label + widest option is wider, the value ellipsizes, start-aligned like every select value. In a crowded band it does not shrink (the band scrolls) — an app's own wrapper around a band select needs `shrink-0` for the same. `check:joined-label` asserts at desk width that no content-fit band select truncates its longest option and that the width survives a selection change, and that in a 360px container nothing overflows and the value ellipsizes.
- **Phone:** below `md` the `PageFrame` toolbar's filters live in a bottom filter sheet (PLACEMENT.md "The page frame"). The sheet re-enters the band, so each filter keeps its joined label and desktop wording (no mobile-only abbreviations); the sheet sets the `lg` step (44pt, 16px text so iOS does not zoom) on every control that doesn't pick one, and lines the label cells up in one ~130px column. Only the container changes.

### Typography

**House style B — "Ledger" (2026-06-21; face and figures per ADR-0009, 2026-10-06).**
The house face is **Inter**, for prose and figures alike: all figures (money / IDs /
quantities / dates) render `tabular-nums` at regular weight in the sans — aligned
digits, no mono face, no figure weight. `--font-mono` is the system mono stack, for
code only (JSON / config text, hex input). The house faces are registered as `--font-sans` / `--font-mono` in
the donor-owned `tokens.layer.css` `@theme`. A project that loads its own faces (Next:
`next/font/google`; Vite/gallery: a `<link>` in `index.html`) binds them with a `@theme`
re-declaration in its brand `src/styles/tokens.css` — the commented FONT BINDING block —
since a later `@theme` replaces the donor's `--font-*` rather than stacking; leaving it
commented is what lets a donor-side face change reach the project on a version bump. For a
runtime app `next/font/google` / the Google `<link>` is fine; a project running screenshot
baselines instead self-hosts the pinned Inter v20 latin woff2 (`@font-face` or
`next/font/local`) — Google intermittently serves a different Inter build that shifts
baseline pixels (the donor's own flake: CI run 41873948155). Everything stays
`font-sans`; number cells add `tabular-nums` — the layout primitives (`StatTile`,
`KeyValueRow`, `MetricRow`, the shared table rows) already carry it on their value,
so consumers get it for free. Never hand-write `font-mono` on a figure or an ID. The brand accent's *value* is **not** part of the house style — it
stays each app's `--primary` override (the baseline default is a deep blue,
`222 70% 42%` / dark `222 80% 68%`); its *placement* is fixed (ADR-0007 §4).

**Ledger type scale.** House style B runs a tight scale — every step ~1–2px below
a conventional UI: labels `text-xs` (12px medium muted, sentence case), ledger
body (`KeyValueRow`/`MetricRow`/embedded tables) `text-[13px]`, headline figures
`text-base` (16px). Numbers stay tabular; prose/notes keep `text-sm` for readability.
This density is part of the Ledger voice — apply the same step-down to new
ledger surfaces rather than reaching for the default `text-sm`/`text-xs`. The page
title is the one exception: it sits on its own **display step** (ADR-0007 §2),
above this tight scale, so the page has a focal point — the rest of the ladder
stays tight *because* the title doesn't.

**Figures.** The house face owns how a figure *looks* (Inter / `tabular-nums` / regular weight,
ADR-0009); `formatFigure` owns what it *says*. A figure **value** — money, a percent, a quantity,
a ratio — is formatted by `formatFigure` from `design-baseline/lib/format`, never by an inline
`Intl.NumberFormat` / `toLocaleString` / `toFixed` at the call site. The house scale for each
figure kind is explicit in the `kind` argument, never inferred: `currency` (2 decimals —
`1.234,56 €`), `percent` (percent points, 1 decimal — `47,3 %`), `fraction` (0–1, 1 decimal —
`0.473 → 47,3 %`; the same scale as `percent`, one less divide), `ratio` (plain ×100, 0 decimals),
`count` (0 decimals). Scale is part of the kind: `percent` and `fraction` both render `47,0 %`
for `47` / `0.47`, so the caller's value scale is the contract, not the formatter's guess.
Options:
`decimals` (override the kind's scale), `signed` (explicit `+`), `locale` (default `de-DE` — the
fleet is German today), `currency` (default `EUR`). A real U+2212 minus renders for negatives;
`—` for a missing value. Domain mapping stays in the consumer (a BWA `display_format` → `kind`);
the baseline ships only the generic kinds. **Enforcement (gate 2):** the
`no-inline-number-format` rule in `_adherence.json` (an inline figure formatter — `new
Intl.NumberFormat`, `.toLocaleString(`, or a `.toFixed(` sharing a line with a `%`) is a `warn`
hit; the ratchet flips it to `error` once the class is clean (ADR-0003). Dates are not figures — a
domain `Intl.DateTimeFormat` at the call site is the shape the demos model.

**Heading signatures** (canonical, do not hand-roll — compose the layout primitives that own them):

| Level | Token | Owned by |
|-------|-------|----------|
| Page title (`h1`) | `text-display-title font-semibold tracking-tight` (30px, ADR-0007 §2) | `PageHeader` |
| Nested page title (`h2`) | `text-base font-medium leading-tight tracking-tight` | `NestedPageHeading` |
| Section heading (`h2`, bare) | `text-[15px] font-semibold leading-snug text-foreground` (`SECTION_HEADING_CLASS`) | `SectionHeading` |
| Card title (`h2` in a card) | `text-[13px] font-semibold leading-snug text-foreground` (`CARD_TITLE_CLASS`), inside the card padding, no ruled band | `SectionCard` → `SectionHeading` |
| Label (sidebar/nav groups, stat labels, column headers, `<Overline>`) | `text-xs font-medium text-muted-foreground` (`OVERLINE_CLASS` / `COL_HEADER_CLASS`) | `Sidebar`, `StatTile`, `FigureTable`, … |

**Sentence case throughout (ADR-0016).** No shared heading or label renders
`uppercase` or letter-spaced; the uppercase overline is retired. Placement picks the
heading rung — a `SectionHeading` inside a `SectionCard` is the card title, bare it is
the section heading — never a prop. The sidebar group chevron shows on hover/focus only.
Callouts: the `warning` `Alert` is border-only — the status colour on the border and
the icon, foreground text, no tinted fill.

### Surfaces

Three elevation steps in a fixed order, separated by tone; a raised surface on
the canvas also carries a hairline border (ADR-0015, superseding ADR-0007 §3):

| Step | Utility | Where | Light | Dark |
|------|---------|-------|-------|------|
| sunken | `bg-surface-sunken` (= `bg-sidebar`) | the sidebar | `--background` + 6% `--foreground` | `--background` |
| canvas | `bg-surface-canvas` | `AppShell`'s `<main>` | `--background` + 3% `--foreground` | `--background` + 4% `--foreground` |
| raised | `bg-surface-raised` (= `bg-card`) | `SurfaceFrame`, `SectionCard`, `StatTileRow`, cards | `--background` | `--background` + 9% `--foreground` |

The steps are `color-mix` values the layer derives from the brand's `--background`
/ `--foreground` (`--db-surface-*`, fixed per theme), so the order holds under any
palette. Every raised surface directly on the canvas carries the **hairline
border** and the fixed radius; a raised surface
nested inside another raised surface carries **neither border nor fill**
(`RaisedSurfaceContext`, `layout/surface.ts` — no card-in-card). Internal rules
(toolbar bands, hairline dividers) stay; a card's title sits inside its padding with
no ruled band under it, and dialog/drawer header bars carry no `border-b` either
(ADR-0016). Shadow (`shadow-sm`) is
reserved for overlays: modals and popovers.

**One page frame.** A page is its `PageHeader` title over its body — one untitled raised surface, or a stack of raised section cards on the canvas when the archetype's shell picks that shape (ADR-0015; never a call-site choice) — `PageFrame`, owned there; where every control goes is its slot table (ADR-0008, `docs/PLACEMENT.md`). There is no on-surface page title and no header fill: the display-step `h1` is the page's one focal point (ADR-0007 §2).

A full-frame shell types its frame slots as `PageShellFrameProps` (every `PageFrame` slot but the body, root class, and back-link/icon chrome — an `Omit`, so a new slot reaches every shell) and forwards every one, best as one `...frame` rest spread: destructuring one beside `...rest` and forwarding only `...rest` drops it silently, and the adherence lint's `archetype-swallowed-pageframe-slot` rule (`_adherence.NOTES.md`) fails it.

## Component inventory (`src/components/ui/`)

Standard shadcn/ui set:

`accordion`, `alert`, `alert-dialog`, `avatar`, `badge`, `button`, `calendar`, `card`, `checkbox`, `collapsible`, `command`, `dialog`, `dropdown-menu`, `form`, `input`, `label`, `pagination`, `popover`, `progress`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `switch`, `table`, `tabs`, `textarea`, `tooltip`

Plus:

- `confirmation-dialog` — opinionated wrapper around `AlertDialog` for "Are you sure?" prompts.
- `error-boundary` — React `ErrorBoundary` class component (depends on `@/utils/logger`).
- `segmented-control`, `search-input`, `state-view`, `icon-avatar`, `cell-input`, `color-field`, `file-field` — shared content molecules (see "Shared content molecules" below). These are the single owners of the pill-toggle, toolbar search, async-plane, entity-circle, inline-cell-field, native-colour-picker, and native-file-picker patterns; compose them rather than hand-rolling.

Don't modify these files directly. To extend or recolor a component, wrap it. To upgrade, regenerate with `npx shadcn add <name>` after copying.

## Hooks (`src/hooks/`)

These ship alongside `components/ui/` because the shadcn primitives import them directly. They must be copied with the rest of the tree.

- `use-mobile` — `useIsMobile()` matchMedia hook. Imported by `components/ui/sidebar.tsx` for the mobile sheet fallback.

## Utils (`src/utils/`)

- `logger` — console logger with the four standard levels: `debug` (gated on `process.env.NODE_ENV !== "production"` — the `import.meta.env.DEV` variant broke under Next builds, so the `process` guard is deliberate; see the comment in `src/utils/logger.ts`), plus `info`/`warn`/`error` pass-throughs. Only `error` has a donor call site (`components/ui/error-boundary.tsx`); the other three exist for downstream consumers, because this file ships in the package and a narrower donor surface breaks their call sites (see "Donor file scope" below). Swap for a real logger (Sentry, pino) in projects that need one — keep the same surface so the import doesn't churn.

## Archetypes (`src/components/archetypes/` + `docs/archetypes/`)

Archetypes are page-shape contracts that sit on top of the layout primitives. Each archetype is a 12–15 layer spec covering route, shell, header, toolbar, data fetching, types, mutations, mobile, permissions — plus reference primitive components that implement the chrome. See `docs/archetypes/README.md` for the methodology.

Each archetype is importable from the package as `design-baseline/archetypes/<slug>`. `docs/archetypes/MANIFEST.json` is the living catalog of what ships — read it rather than relying on any list enumerated here.

Archetypes are optional — projects that don't want the page-shape vocabulary can use the baseline chrome alone. Project-specific archetypes live in the consuming project's own `docs/archetypes/`, alongside nothing the donor owns — the baseline's contracts ship inside the package.

## Layout primitives (`src/components/layout/`)

| Component     | Responsibility                                                 |
|---------------|----------------------------------------------------------------|
| `AppShell`    | Top-level composition — mounts `TooltipProvider`, `SidebarProvider`, and the toast viewport (`<Sonner>`). Slots: `sidebar`, `header`, `children`. |
| `AppSidebar`  | Brand + collapsible nav groups + footer. Takes `navItems`/`groups` + a `renderLink` prop so it stays router-agnostic. Persists collapsed groups to `localStorage` — pass `collapseStorageKey={null}` to run them uncontrolled (`defaultOpen`) instead, which is what an app whose shell sits in its root layout wants. `collapsible="icon"` + `rail` opt into the `ui/sidebar` icon rail; every nav row carries the primitive's `tooltip`, which is its only readable name once collapsed. An `aboveNav` slot sits in the top row beside the brand mark for a project's own workspace/tenant/asset switcher — `footer` would pin it to the bottom of the rail instead. In the collapsed icon rail the slot stays visible (stacked under the brand mark), so the switcher must ship a compact icon-sized variant; the `footer` hides there. |
| `AppHeader`   | Title + center slot (search) + right slot (actions, user menu). Sidebar trigger on mobile. |
| `PageHeader`  | Canonical **page** title block (distinct from the app `AppHeader`): title + optional subtitle / icon / actions / back-link. The single source of page-title typography — `text-display-title font-semibold tracking-tight` (the display step, ADR-0007 §2). Pages get it through `PageFrame` (the shells), never beside a shell. Router-agnostic via `renderBackLink`. A `badges` slot renders read-only status `<Badge>`s inline next to the title (the detail-overview "one home for status"). |
| `NestedPageHeading` | Canonical **nested page** title — the middle rung of the heading ladder, between `PageHeader` (the `<h1>` page title) and `SectionHeading` (the overline sub-section label). Renders an `<h2>` at a single fixed scale (`text-base font-medium leading-tight tracking-tight`) with **no size/weight/variant prop** — the type scale is fixed in the component, per the appearance-locality rule (ADR 0004). Use when a parent route layout owns the `<h1>` (a tabbed sub-route like `/:resource/[id]/:section`) and the page below it still needs a title of its own (e.g. "Devices", "History", "Members"). Prop shape matches the `PageHeader` family — `title` + optional `subtitle` / `badges` / `actions` — so the three ladder rungs read as one family. |
| `PageFrame` | The **one page frame** (ADR-0008): `PageHeader` + one untitled `SurfaceFrame` whose first band holds `toolbar` / `count` / `viewOptions`. Every page archetype shell renders through it; nested inside another `PageFrame` it titles itself with `NestedPageHeading` and joins the parent surface. |
| `SectionHeading` | Canonical **section** title — a sentence-case `<h2>`: 15px semibold foreground bare (`SECTION_HEADING_CLASS`), 13px inside a `SectionCard` (`CARD_TITLE_CLASS`, ADR-0016) + optional description / actions. The single source of sub-section title typography. Usually consumed via `SectionCard` (below); use it directly only for a bare heading with no bounding card. |
| `SectionCard` | Canonical **titled bounded section** — a card with an optional `SectionHeading` card title inside its padding, no ruled band (+ description / actions slot; ADR-0016) and a flush-or-padded body, graded by `tone`. The single source of the "heading bound to its content as one block" shape. Composed by `DetailSection` (detail-overview), grouped-list groups, and form-page field groups. A section heading should never float as plain text above a detached card — wrap the block in `SectionCard`. `chrome={false}` renders it chromeless (title + padding, no border/shadow) for embedding inside an already-bounded surface (e.g. the detail-overview shell's rail). |
| `StatTileRow` / `StatTile` | Canonical **KPI / aggregate strip** — one bounded surface with hairline-divided cells (`StatTile`: label + `tabular-nums` value (24px at the compact step, `text-display-stat` under touch; ADR-0017) + an optional context line — a comparison, period, or delta, ADR-0007 §6). Shared across archetypes: detail-overview's `stats` slot and the analytics-dashboard KPI row. (Re-exported from `@/components/archetypes/detail-overview` for back-compat.) |
| `ProgressPath` | Canonical **progress as real steps** (ADR-0020 §3). Each step has its own state (`done`, `current`, `open`, `choice`), so gaps are allowed. The form follows from the data: unlabelled steps draw the snake (four per row; the plain bar from 13 steps), labelled steps the line, grouped by phase and scrolling sideways when narrow. States differ by shape, the current step's dot reads `--marker`, and it renders on the page and inside a page's `lead`. |
| `ProgressTracker` | **Deprecated: use `ProgressPath` with labelled steps.** Stays until its last user has moved. **Horizontal lifecycle / pipeline stepper** — an ordered set of stages with one `current` marker and `done`/`pending` states (dot + connector per stage). Token-pure (`--primary` for done/current, `border`/`muted` for pending) so it re-skins with the fleet. Promoted rule-of-2 (order lifecycle + deal pipeline); used in the detail-overview `content` slot. Labels wrap inside their column; set `lang` on the tracker or an ancestor, else `hyphens-auto` does nothing. |
| `LeadPanel` | The page lead (ADR-0020 §2): the one surface filled with `--primary`. Internal: a page reaches it only through the `lead` slot of `grouped-list` or `detail-overview`. It turns the ink roles over for everything inside it (text, buttons, borders, focus ring), so content needs no class of its own to read on the fill. |
| `MetricList` / `MetricRow` | Canonical **compact "figures at a glance" readout** — a vertical list (unruled at the compact step, ruled under touch; ADR-0017) with an emphasized right-aligned `tabular-nums` value and an optional "show more" disclosure (`MetricList more={…}`) for secondary figures. Neither `StatTileRow` (horizontal, wants the main column) nor `KeyValueRow` (no value emphasis/collapse) — a third shape for the Command Rail `summary` slot (Revenue + Gross profit / Gesamtwert + ARR pinned, the rest behind the disclosure). |
| `AuthCard` | Centered single-card shell for **off-app utility screens** — sign-in, not-authorized, generic error / 404. Centered header (icon in a 56px tinted circle, title, description) + body (form/actions) + footer. Required `purpose` keys the circle colour from what the screen is: `sign-in` (can proceed by authenticating) = primary tint, `denied` (signed in, no access) = destructive tint, `error` (404/crash, identity irrelevant) = muted. A layout primitive (not a page archetype — these screens have no toolbar/data/list shape); render *outside* `AppShell`. `lint-design`'s `pageShell` rule accepts it as an off-app page's shell (RULES hard rule 12). Its wrapper is transparent (it is also embedded in `AppShell` content as an admin wall); an off-app page puts it on a `bg-muted/30` plane. |
| `SectionNavShell` | Secondary "section" layout — a grouped vertical nav (`ScrollArea`) beside a content slot. Takes `groups` + `pathname` + the same `renderLink` render-prop as `AppSidebar`, so it stays router-agnostic; the consumer passes its `<Outlet />` as `children`. Responsive: nav stacks above content below `md`. |
| `BottomNav`   | Mobile bottom-tab nav (`md:hidden`, fixed to viewport bottom; `PhoneShell` moves the same bar to the top from `md` up). Takes `items` + optional `moreItems` that overflow into a bottom `<Sheet>` drawer. Pairs with `AppHeader.showSidebarTrigger={false}` when the app drives mobile nav from here instead of the sidebar sheet. **Not** router-agnostic — imports `NavLink` directly (see peer deps below). |
| `PhoneShell` / `PhoneFrame` | The phone surface (ADR-0019): `PhoneShell` is the route-group layout (one column, `BottomNav`, four safe-area insets, root `data-slot="phone-shell"`; from `md` up the nav is the top row of the header surface and the content one centred column of at most 1040px, 640px for forms and threads); `PhoneFrame` is the per-page frame (back + title header, body, sticky action bar of one primary and at most one secondary above the nav, closed `viewport="scroll"|"owned"`). Phone archetypes render `PhoneFrame`; a page never imports it. |
| `ThemeToggle` | Sun/moon icon `<Button>` opening a `<DropdownMenu>` with Hell/Dunkel/System options. Drives `next-themes` `setTheme`. Drop into the `AppHeader` `right` slot. Labels are German. |

Optional `NavItem` / `AppHeader` fields for niche shells:

- `NavItem.exact?: boolean` — require an exact pathname match for the active highlight. Set on parent routes (e.g. an `/admin` dashboard tile) that would otherwise stay highlighted on every sub-route like `/admin/users`. Default: prefix match (`pathname === path || pathname.startsWith(path + "/")`).
- `AppHeader.showSidebarTrigger?: boolean` (default `true`) — hide the mobile hamburger when the consumer owns mobile navigation outside the sidebar (e.g. a bottom-nav + a separate `<Sheet>` drawer). Leave default for projects that use the built-in mobile sidebar sheet.

Peer deps for the two optional primitives above:

- `ThemeToggle` requires **`next-themes`** (already a baseline dependency) — wrap your app in its `<ThemeProvider>`.
- `BottomNav` requires **`react-router-dom`** as a peer dependency. Unlike `AppSidebar`/`SectionNavShell`, it is **not** router-agnostic — it imports `NavLink` directly rather than taking a `renderLink` prop. The baseline does not declare `react-router-dom` (it stays router-neutral for the rest of the shell), so the consumer provides it. Next.js / TanStack-Router consumers should swap the `NavLink` calls or skip this primitive.

Pages own everything inside `<main>`. Cross-cutting things (search, notification bell, user menu) plug in via the header's `right` slot — the baseline doesn't ship them.

### Two-level navigation — `<SectionNavShell>`

Some sections (settings is the canonical case) need a *second* nav level: a grouped sub-nav that persists while you move between the section's pages. `<SectionNavShell>` is that layer. It is a layout primitive — a sibling of `<AppSidebar>`, **not** a page archetype — so it comes from `design-baseline/layout`, not from an archetype import.

The shape is three nesting levels:

```
AppShell                       ← app chrome (sidebar + header + main)
 └─ <main>
     └─ SectionNavShell        ← mounted on the parent section route (e.g. /settings)
         ├─ aside (grouped sub-nav, scroll area)
         └─ children            ← the router's <Outlet/> = the active section page
             └─ SettingsPageShell  ← from the tabbed-settings (F2) archetype
```

Wire it on the parent route and pass the router's `<Outlet />` as `children`:

```tsx
// /settings route element
<SectionNavShell groups={settingsNavGroups} pathname={pathname}
  renderLink={(item, children) => <NavLink to={item.path}>{children}</NavLink>}>
  <Outlet />
</SectionNavShell>
```

The child pages rendered through the outlet are the archetype layer — typically a `<SettingsPageShell>` (tabbed-settings F2), which the shell's content slot hosts without padding clashes (`SettingsPageShell` omits outer padding precisely because a section layout supplies the inset). The nav-group *content* — routes, labels, icons — is consumer config; the primitive ships zero routes or domain nouns. See `src/examples/section-nav-demo.tsx` for a router-free worked example.

### Ownership boundary — baseline vs. project

The baseline owns the **rendering and interaction behaviour** of `<AppSidebar>` and `<AppHeader>`: markup, active-state styling, text-selection suppression on click, keyboard handling, collapse persistence, mobile sheet fallback. Behaviour bugs (e.g. clicking a nav item selecting its label) are baseline bugs — fix them once in the donor, cut a tag, and every consumer picks the fix up by bumping its pin.

The project owns the **content and grouping shape** of its navigation: the `navItems` / `groups` props it passes to `<AppSidebar>`, the flat-vs-grouped decision, labels, icons, route paths, and any project-specific switchers (e.g. `controlling-app`'s asset switcher). Two mature targets — `brickshop-manager` (flat domain groups) and `controlling-app` (asset-scoped nav) — deliberately use different grouping concepts, and that divergence is by design. Do **not** push project grouping logic up into the baseline.

If you find yourself shadowing `components/layout/Sidebar.tsx` or `components/ui/sidebar.tsx` inside a consumer to fix a behaviour issue, stop — fix it in the donor here and bump the consumer's pin instead. A shadowed copy stops receiving donor fixes; that is a deliberate fork, not a patch.

### Donor file scope — what the package owns vs. what your project owns

Not every file in this repo reaches a consumer, and of the ones that do, not all are the
donor's to own. There are four categories. The package `files` list decides the first split;
the `tsconfig` `paths` arrays in `docs/PACKAGE.md` decide the second.

> **Donor-dev gallery is never shipped.** The `gallery/` app, `vite.config.ts`, `gallery-dist/`,
> and the gallery-only dev deps (`vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`,
> `react-router-dom`) exist only so the baseline can be browsed visually (`npm run gallery`) and
> mounted as a "design plugin" in the dashboard hub. They are **not** part of the baseline — the
> package `files` list carries `src/...` and the contract docs, never the harness. Vocabulary for
> all of this is pinned in [`docs/TAXONOMY.md`](./TAXONOMY.md).

> **Donor component tests** live colocated as `*.test.tsx` next to the primitive they cover (see
> `src/components/archetypes/**/*.test.tsx`), run via `npm test` (`vitest.config.ts`, root-scoped).
> The test-only dev deps (`vitest`, `@testing-library/react`, `jsdom`) exist so the donor can
> regression-test behavior a type-only check can't verify — e.g. ref forwarding, where TypeScript
> can't tell a `ref` prop is silently discarded at runtime. They are donor-dev deps, not peer or
> runtime ones, so a consumer never installs them; the colocated test files ship inside
> `src/components/` but nothing imports them, so they are never part of a consumer's build graph.

**Package-owned primitives** — the donor is the source of truth and a consumer imports them
rather than holding a copy:

- `src/components/ui/*` (the shadcn/ui set), exported as `design-baseline/ui/<name>`
- `src/components/layout/*`, exported as `design-baseline/layout`
- `src/components/archetypes/<slug>/*`, exported as `design-baseline/archetypes/<slug>`
- `src/lib/utils.ts` → `design-baseline/lib/utils` (`cn()`)
- `src/lib/format.ts` → `design-baseline/lib/format` (`formatFigure` — the one figure formatter,
  the **Figures** paragraph above; figures go through it, never an inline `Intl.NumberFormat` / `toFixed`)
- `src/hooks/use-mobile.ts` → `design-baseline/hooks/use-mobile`
- `src/utils/logger.ts` → `design-baseline/utils/logger` (kept framework-agnostic via the
  `typeof process !== "undefined"` guard — do not "improve" by Vite-only or Next-only references)
- `src/styles/tokens.layer.css` → `design-baseline/tokens.layer.css`, the donor-owned half of the
  tokens stack: `@import "tailwindcss"` entry, `@theme` config (colour/font/radius/motion roles +
  keyframes), `@custom-variant`, the utility definitions, layer base. It is the only tokens file
  the donor owns — the brand half below it is the only tokens file a consumer owns.

Because a consumer's imports resolve **into** these files, the donor's exported surface for the
`.ts`/`.tsx` ones must stay a **superset** of what the fleet already calls. Narrowing it (dropping
a method with no donor call site) does not deprecate a downstream caller — it breaks that caller's
typecheck the moment they bump the pinned tag. Check the fleet before trimming an export here, and
widen rather than cut when a consumer is found. See `docs/ARCHITECTURE.md` §3a. (For
`tokens.layer.css` there is no export surface to keep a superset of — the contract is that a
consumer's brand file `@import`s it from the package, so the layer may freely gain `@theme` roles,
keyframes and directives, and a donor-side fix reaches every consumer on the next tag bump.)

**Shadowed primitives** — package-owned, but a consumer may keep its own copy that wins:

`docs/PACKAGE.md` points each `@/components/...` alias at a **two-entry array, project first**, so
a file the consumer keeps — a triaged fork, a consumer-only primitive — resolves ahead of the
package's copy without moving a single import. That is the escape hatch, and it is per-file: a
consumer shadows `ui/button.tsx` alone and still gets every other primitive from the package.
A shadowed file stops receiving donor fixes, so it is a deliberate fork, not a default. There is
no barrel merge to worry about any more: a consumer imports `design-baseline/layout` for the
donor's primitives and its own `@/components/layout` for its local ones, so a project-local
primitive never has to survive a clobbered `index.ts`.

**Project-owned files** — the donor ships a default, the consumer owns the copy:

- `src/styles/tokens.css` — the **brand token file**: `@import "design-baseline/tokens.layer.css"`
  plus the `:root` and `.dark` HSL blocks (the Re-skin checklist below documents which values to
  override). This file lives in the consumer's own tree and the donor never writes to it, which is
  why brand colours are structurally safe: the donor half (theme config, keyframes,
  `@plugin`/`@import` directives, layer base) arrives through the import, not through a copy.
- `components.json` `style`/`rsc` flags (the `rsc` flag specifically must match the consumer's
  framework: `true` for Next App Router, `false` for Vite)
- Project-specific layout additions (e.g. `BottomNav.tsx`, brickshop's customized `Header.tsx`) and
  wrappers (brickshop's `AppSidebar.tsx`, `MainLayout.tsx`). **Note:** the donor ships a canonical
  `PageHeader.tsx` (see the layout table above) — a pre-existing project-local `page-header.tsx`
  (lowercase) is a *different* file, but new projects should prefer the baseline `PageHeader` and
  migrate local title blocks onto it.

**Operating rule for a tag bump**: cut a tag in the donor, bump the pinned version in the
consumer, then run the consumer's typecheck. Nothing in the consumer's tree changes, so there is
no diff to review and no revert pass — the two categories that used to need one (a clobbered brand
`tokens.css`, a clobbered barrel) no longer exist as copies at all. What a bump *can* surface is a
narrowed donor export breaking a call site, which is exactly what the superset rule above exists to
prevent, and a shadowed file silently missing a fix, which is the cost of having forked it. The two
real re-broadcasts of the copy era (mistra PR #126, hk-crm PR #44) each needed a manual revert pass;
that whole class of work is what the package removed.


## Shared content molecules — same mental model, identical render

Two content patterns recur *inside* many different archetypes. To the user they're
the same thing, so they MUST look the same everywhere — same padding, fonts,
alignment, backgrounds, label positions — regardless of which archetype hosts
them. Each has exactly **one owner**; using it is mandatory, hand-rolling is drift.

- **A list/table of records → the shared `<Table>`** (`components/ui/table`), via
  the archetype's table shell (`ListWithDetailShell`, `SettingsTableShell`) or
  `<Table>` directly. A "team" tab, a settings table, a list-with-detail, an
  embedded detail table are the same molecule — all render through `<Table>`.
  **Never** hand-roll a record list as `<ul>`/`<div>` rows (it won't match the
  table's padding/borders/header treatment). (A chronological *feed* is a
  different molecule — see archetype H / `FeedItem`.)

- **A form field → the shared field stack**: a label *above* the control, using
  shadcn `<Label>` + `<Input>`/`<Select>`/`<Textarea>` with `space-y-1.5`. In an
  RHF form (form-page) use the bound `<FormField>`/`<FormLabel>`/`<FormControl>`/
  `<FormMessage>` variant — *same visual* (`<FormItem>` is pinned to the same
  `space-y-1.5` gap precisely so an RHF field and a manual field match). A field
  looks identical whether it's in the form-page, the extensive create form, or the
  slide-in crud-dialog. **Never** hand-roll `<label>`/`<input>`/`<select>` — the
  label weight, input height, focus ring, and spacing will drift. Inside a
  toolbar band the same field renders with its label joined to the box instead
  ("Toolbar field labels" above).

Smaller molecules with the same single-owner rule (promoted from the 2026-06-14
consolidation pass, after an audit found each hand-rolled in 3–4 places):

| Molecule | Single owner | Never hand-roll |
|----------|--------------|-----------------|
| One-of-N mode/filter pill row | `SegmentedControl` (`ui/segmented-control`) | a `<div className="rounded-md border p-0.5">` of `<button>`s |
| Toolbar search box (incl. compact/mobile/clearable/match-counter) | `SearchInput` (`ui/search-input`) — `inputSize` (sm/default/lg), `clearable`, `count`, native passthrough (`inputMode`…) | a `relative max-w-sm` wrapper + `Search` icon + `<Input className="pl-9">`, or any hand-rolled clear-X / count caption |
| Per-row overflow menu | `RowActionsMenu` (`archetypes/shared`) | a private `⋯` `DropdownMenu` per shell |
| Loading / empty / error plane (icon + title + description + CTA) | `StateView` (`ui/state-view`) | inline "Loading…" / centered `<div>` / ad-hoc `<Alert>` / a two-line hand-rolled empty |
| Entity circle (icon / initials) | `IconAvatar` (`ui/icon-avatar`) | a `<span className="rounded-full bg-muted">` |
| Status / category chip | `<Badge>` (`ui/badge`) | a `<span className="rounded-full border px-2.5 py-0.5">` |
| Positive / caution status color | `--success` / `--warning` tokens (`styles/tokens.css`) | `bg-green-500`, `text-emerald-600`, `bg-amber-50`, or a second tone→class map beside `<Badge>`'s |
| Quality / affordance marker (e.g. rating stars) | `--rating` token (`styles/tokens.css`) — no `-foreground` pair, drawn onto the surface | `text-amber-500`, hard-coded hex star ink, or `--warning` for the star (it is a quality signal, not an alert) |
| Muted label (the retired overline role) | `OVERLINE_CLASS` (`layout/overline`), via `StatTile`/`<Overline>` | a re-typed `text-xs uppercase tracking-*` string |
| Editable control flush in a table/grid cell | `CellInput` / `CellSelect` (`ui/cell-input`) | a bare native `<input>`/`<select>` in a `<td>` |
| Native colour picker (swatch + hex) | `ColorField` (`ui/color-field`) | a bare boxed `<input type="color">`, with or without a paired hex `<Input>` |
| Multi-pick list (checkbox rows bound to a `string[]`) | `CheckboxListField` (`ui/checkbox-list-field`) | a hand-rolled bordered checkbox list with its own `max-h-* overflow-y-auto` cap (a second scroll container inside `CrudDialogBody`) |
| Native file picker (trigger + selected row) | `FileField` (`ui/file-field`) — `variant` (button/dropzone), `accept`, `multiple`, `busy`, `maxSizeBytes` | a hidden `<input type="file">` + hand-rolled trigger / `input.value=""` reset / filename+size row |

`StateView`'s empty variant offers **at most one** next-step action (ADR-0007 §7 — `action` is a single slot, not a list). Whether a call site passes two actions can't be caught by the zero-dep line-pattern scanner (ADR-0003) — it has no way to count sibling elements inside a `ReactNode` prop — so this is a **manual contract-close review step**: when closing an archetype's empty-state API, confirm its `action`/`emptyStateAction` call sites pass exactly one control.

One **deliberate** non-molecule (don't force it onto the owners above): the
matrix-grid pivot `<table>` (sticky columns + group spans — not a record list). Its
inline-cell control is no longer a carve-out — that's now the `CellSelect` molecule
(`ui/cell-input`), the shared owner of any editable control sitting flush in a cell. The toolbar band is `PageFrame`'s; a shell never spells it.

This is the same discipline as the page frame (one inset owner) and headings (one
`PageHeader`): consistency by construction. The bounded surface has one owner
too — `<SurfaceFrame>` (`layout/SurfaceFrame`): the flat `rounded-surface bg-surface-raised`
frame (House style B — no shadow, hairline border, ADR-0015) `PageFrame` mounts for every page; the four
independent spellings the copy used to allow (`shadow-sm` in one shell,
`overflow-x-auto` in another) are its named modes, not separate frames. A reviewer's test in the gallery: two
tables, two fields, or two of any molecule above, in *different* archetypes must be
visually indistinguishable.

## The baseline is a design language — and how project add-ons stay native

The components in this repo are the convenience layer. The thing that actually
unifies the fleet is the **design language underneath them: tokens + atoms +
recipes.** Every project will, legitimately, need components the baseline doesn't
ship (domain-specific surfaces, one-off interactions). The goal is not to forbid
those — it's that **nobody can tell which components are baseline and which are the
project's own.** That holds only if the add-ons are built from the same substrate.

Two independent questions for any element (don't conflate them):

- **Own it?** (Axis A) — promote to a shared component only if its structure +
  behaviour recurs (rule-of-2) and is stable. Most things eventually should; some
  never will. "Special functionality" is no excuse to skip the *look* — an
  inline-cell editor is functionally special but visually just an `<Input>`.
- **Conform to the look?** (Axis B) — **mandatory for everything**, baseline and
  add-on alike.

### Conformance contract for project-specific components (the add-on rule)

A component the baseline will never own must still:

1. **Use tokens, never literals.** `bg-muted` / `text-muted-foreground` /
   `border-input` / `text-destructive` / `<Badge variant>` — never `bg-green-100`,
   `text-slate-500`, hard-coded hex, or arbitrary `rounded-[..]`/`shadow-[..]`.
2. **Compose from the shipped atoms** — `Button`, `Input`, `Select`, `Card`,
   `Badge`, `Table` — never raw `<button>`/`<input>` where an atom exists.
3. **Follow the recipes** — the spacing rhythm, density, focus ring, and heading /
   overline signatures documented above.

An add-on that does these three reads as native with zero baseline code behind it.
The fleet audit's **Axis-B conformance scan** enforces this against *all*
components, not just adopted ones — a rising conformance count is the early
signal that the base/add-on seam is starting to show. When a hand-rolled pattern
crosses the rule-of-2 (appears in a 2nd project), it trips onto the
[promotion radar](PROMOTION-RADAR.md) as an Axis-A candidate to absorb into the
baseline.

## The fleet audit rubric — what the scanners score

The fleet audit is a **read-only** sweep (it measures; it never gates and never
writes to an audited project — see [RULES.md](RULES.md)) that maps every
frontend project's pages onto the baseline archetypes and scores three axes:
**Axis A** (molecule drift — hand-rolled what the donor owns), **Axis B**
(conformance — off the visual substrate), **Axis C** (adoption quality — adopted
the shell but kept the legacy content). Each axis's deterministic half is the
machine form in [`docs/audit-signals.json`](audit-signals.json); its LLM half is
the per-page walk. Axis C's full treatment lives in
[`docs/ADOPTION-QUALITY.md`](ADOPTION-QUALITY.md).

**Two independent questions for every hand-rolled element** (don't conflate
them):

- **Axis A — should it be a shared *component* the donor owns?** Yes if its
  structure + behaviour recurs (rule-of-2) and is stable. Routing per finding:
  `promote` (a new primitive or a variant on an existing one) | `wrap` (a thin
  wrapper around a native control — even native-only gaps like
  `<input type="color|file">` get wrapped so they're shared *and* on-token) |
  `adopt-existing` (the donor already owns the molecule) | `conform-only`
  (Axis B is the whole disposition) | `sanctioned` (rare — both singular *and*
  already fully token-conformant). "Special functionality" is not an escape: an
  inline-cell editor is functionally special but visually just an `<Input>`.
- **Axis B — must it obey the shared *visual language* (tokens, spacing scale,
  radius, focus ring, typography, composed atoms)?** Always yes, no exceptions —
  including the legitimately project-specific elements the donor will never own.

### Molecule rubric (Axis A — hand-rolled molecule → owner)

Grep-able heuristics for hand-rolled content molecules a baseline component
already owns. Each match is a 🔴 drift hit pointing at the owner — signals, not
proof; a human confirms. Where the donor lacks the owner but the pattern
recurs, the routing is promote/wrap, not "exception".

| Hand-rolled signal (regex-ish) | Should use |
|--------------------------------|------------|
| `<ul`/`<div>` rows rendering a record list (cells, columns) | `<Table>` |
| `<label` / `<input` / `<select` / `<textarea` (raw, not shadcn) | shared field stack (`<Label>`+`<Input>`/`<Select>`/`<Textarea>` or RHF `<FormField>`) |
| `<input type="color">` (boxed swatch, optional hex `<Input>`) | `ColorField` (`ui/color-field`) |
| bordered list of `<Checkbox>` rows, optionally `max-h-* overflow-y-auto` | `CheckboxListField` (`ui/checkbox-list-field`) |
| `<input type="file">` (hidden + hand-rolled trigger / dropzone / filename row) | `FileField` (`ui/file-field`) |
| `rounded-md border p-0.5` wrapping `<button>`s | `SegmentedControl` |
| `relative … max-w-sm` + `Search` icon + `<Input className="pl-9">` | `SearchInput` |
| `rounded-full border px-2.5 py-0.5` text pill | `<Badge>` |
| `rounded-full bg-muted` icon/initials circle | `IconAvatar` |
| inline `"Loading…"` / centered muted `<div>` / ad-hoc `<Alert>` for empty/error | `StateView` |
| re-typed `text-xs … uppercase tracking-*` overline | `OVERLINE_CLASS` / `SectionHeading` |
| private `⋯` `DropdownMenu` per table | `RowActionsMenu` (`archetypes/shared`) |

### Conformance rubric (Axis B — applies to EVERY component, incl. add-ons)

Catches the deeper problem the molecule rubric misses: **a hand-rolled thing
that doesn't look like ours.** Runs against all components — baseline, adopted,
and the legit project-specific add-ons — because that's what keeps the add-ons
visually native. A conformance hit is not "adopt a baseline component"; it's
"however you build this, build it from our substrate."

| Conformance violation (signal) | Should use |
|--------------------------------|------------|
| Literal palette color: `bg-/text-/border-(slate|gray|zinc|green|red|blue|amber|yellow|emerald|teal)-\d00` | semantic tokens (`bg-muted`, `text-muted-foreground`, `border-input`, `text-destructive`, `bg-primary`, `<Badge variant>`) |
| Hard-coded hex/rgb in `className` or `style` | tokens |
| `focus:ring-1` / `focus:outline-none` without `focus-visible:ring-2 ring-ring` | the standard focus ring |
| Hard-coded radius/shadow (`rounded-[..]`, arbitrary `shadow-[..]`) | `rounded-md`/`rounded-lg`, token shadows |
| Ad-hoc spacing off the scale (`p-[7px]`, `gap-[5px]`) | the 4px spacing scale + the rhythm above |
| Raw `<button>`/`<input>`/`<select>`/`<textarea>` where a shadcn atom exists | the shadcn atom (`Button`/`Input`/…) |
| Re-declared typography (`text-[13px]`, custom uppercase tracking) | the heading/overline signatures (`OVERLINE_CLASS`, etc.) |

Records land per route as `moleculeDrift` / `conformanceViolations` /
`handRolledMolecules` rows (the fleet pass clusters the last fleet-wide — that
cluster is what feeds the promotion radar).

### Page-level pass (fit + adoption)

The page-level walk classifies each route against the archetype set (a fit
score, driven by the signals recorded per route so a human can override it) and
flags it `adopted` (imports the archetype's baseline primitive) vs
`hand-rolled` (matches the shape, doesn't use the primitive — divergence) vs
`gap` (resembles nothing — a candidate new archetype; the durable form of the
gap list is the promotion radar).

| Signal | Archetype |
|--------|-----------|
| Table + row→detail/panel navigation | A — list-with-detail |
| Table on a `/settings/*` route, row→edit-dialog | D2 — settings-table |
| Table partitioned into titled sections | K — grouped-list |
| 2-D grid, rows × columns, cell interactions | M — matrix-grid |
| RHF form on a dedicated create/edit route | B — form-page |
| Side sheet / dialog with view·edit·create modes | J — crud-dialog |
| Read-only entity page, sections + stat tiles | C — detail-overview |
| Top tab strip delegating to per-tab bodies | F2 — tabbed-settings |
| Matches none ≥ 0.5 | (gap — candidate) |

**Fit score:** `1.0` = uses the baseline primitive (adopted, exact).
`0.6–0.9` = matches the shape structurally but hand-rolled (divergence
candidate). `< 0.5` = weak/no match (gap candidate).

### Triage rubric (green/yellow/red)

Fleet-wide application of the green/yellow/red enforcement grid (placement's
grid: [PLACEMENT.md](PLACEMENT.md)):

- 🟢 **green** — adopted + current. No action.
- 🟡 **yellow** — *essential* variation (domain-appropriate divergence). Action:
  leave it, or capture it as a **variant axis** on the archetype (like
  `crud-dialog layout`). NOT something to flatten.
- 🔴 **red** — *accidental* drift: a page that hand-rolls a shape an archetype
  already covers. Action: adopt / reconcile.
- ➕ **gap** — a shape recurring in ≥ 2 projects with no archetype. Action:
  promote a new archetype (rule-of-2, evidence-backed).
- 🔴 **molecule drift** (Axis A, within-page scan) — a hand-rolled molecule where
  a shared owner exists. Always red, usually low-effort: swap to the primitive.
  Cluster fleet-wide so one sweep fixes a whole class.
- 🟠 **conformance violation** (Axis B) — an element off the visual substrate.
  Applies to *every* component incl. legit add-ons. Action: re-base on
  tokens/atoms — does not require a baseline component.
- 🔴 **wrapper adoption** (Axis C) — the adopted-but-not-torn-down state; its
  tier and action live in [ADOPTION-QUALITY.md](ADOPTION-QUALITY.md#triage-tier).
- ➕ **promotion candidate** (rule-of-2 on hand-rolled molecules) — a pattern the
  donor doesn't own yet, now hand-rolled in ≥ 2 projects. Action: promote/wrap
  into the donor — the root-cause heal.

The hardest, most valuable call is **yellow vs red** — the audit proposes a tier
per finding; a human confirms. Default ambiguous cases to yellow (don't unify
away real difference).

### How it runs

A multi-agent fan-out (one read-only scanner per project, in parallel) → a
single synthesis pass that aggregates, clusters gaps, and triages. Every action
is a proposal a human schedules (a `/ticket`, an iteration session); the
deterministic per-family greps run from `audit-signals.json`, and Axis C's
recurring machine half is the donor's zero-dep
`scripts/scan-adoption-quality.mjs` ([ADR-0005](adr/0005-adoption-quality-scan-zero-dep-donor-script.md))
— discovery radar, never a gate.

## The devices — every page at four devices

Every page is tested at the four devices the fleet delivers to (operator
requirement 2026-10-29; `tablet` added 2026-12-10). One copy ships as `design-baseline/testing/devices`
(`src/testing/devices.mjs`, zero-dependency); the donor's check and every
consumer's Playwright config import it and never retype the numbers.

| Name | CSS viewport | Scale | Flags | Stands for |
|------|--------------|-------|-------|------------|
| `desk27` | 2560 x 1440 | 1 | — | 27-inch QHD monitor (a 27-inch 5K at 2x gives the same CSS size) |
| `laptop14` | 1512 x 982 | 2 | — | MacBook Pro 14-inch at its default scaling |
| `tablet` | 1180 x 820 | 2 | `hasTouch` | iPad class, landscape: the desktop set plus the 44pt tap rule |
| `phone` | 390 x 844 | 3 | `isMobile`, `hasTouch` | iPhone 15 class |

A consumer adds them as Playwright projects:

```ts
import { playwrightProjects } from "design-baseline/testing/devices";
export default defineConfig({ projects: playwrightProjects /* , ... */ });
```

The donor's `npm run check:viewports` (`scripts/check-viewports.mjs`, run in CI)
renders every `kind: "page"` MANIFEST archetype's gallery demo at all four in
real Chrome and asserts what needs no image baseline:

- the page never scrolls sideways, and no visible element is cut off at the viewport edge outside a scroll container;
- the content column is 1144px on `laptop14` and 1680px on `desk27` (896px on document-column pages, none on full-bleed pages; the 1903/1920 steps stay measured on `form-page` — "Spacing & rhythm");
- the desktop toolbar band is one row ("Toolbar field labels", desktop cap);
- **Two surfaces at phone width.** A route is a *phone surface* when its DOM contains `[data-slot="phone-shell"]` (the `PhoneShell` root; no consumer declaration at runtime); every other route is a *work surface*. A work surface at `phone` is held to the readable minimum: no sideways page overflow and reachable navigation (`phoneNav`) — `tapTargets`, `tapOverlap`, `phoneToolbar` and `scrollCue` are not checked. A phone surface at `phone` is held to the strict set below, plus its sticky action bar (`[data-slot="phone-frame-action-bar"]`) staying inside the viewport and above the `BottomNav` (`actionBar`). `tapTargets` and `tapOverlap` also run on `tablet` (`hasTouch`), where a work-surface route otherwise gets the desktop set. A phone-surface route is not run at `desk27`, `laptop14` or `tablet`; its layout from `md` up is checked at 768, 1280 and 1920px instead (ADR-0020 §5).
- on `phone` (phone surface) the toolbar's filter fields live in the filter sheet, the navigation is a `BottomNav` or the sidebar sheet, and tap targets are at least 44px (a control's own box, its wrapping `<label>`, or its `TOUCH_TARGET_CLASS` hit area — "App touch density"; a link inside running text is exempt), and a tap 1px inside each edge of a target reaches that target, not a neighbour's hit area.
- a table's label (first text) column is never narrower than ~6ch (`figureTable`, `tableColumn`), and a horizontal scroller with content past its right edge shows the shared right-edge cue (`ScrollCue` from `archetypes/shared`, `scrollCue`); archetype label columns take `FIRST_COLUMN_CLASS` (~8ch min, ~40% max, truncated), right-aligned figure cells never wrap.
- a nested horizontal scroller is flagged when its content is wider than its box (`nestedOverflow`): the page scrolls inside `main`, so the viewport-edge checks above never see an `overflow-x: auto|scroll` container that scrolls sideways on its own. An *intended* region — a wide table, a matrix, a code block — opts out with `data-scroll-region` on the scroller or an ancestor; the shared `ScrollCue` renders its scroller with the marker so donor tables, matrices, boards and steppers need nothing per call site. The outermost offender is reported, as `clipped` is.
- text is never lost silently: a box clipping horizontally by `overflow-x: hidden|clip` wider than it is and holding text — directly or in a nested visible element whose painted text straddles the box's right edge (`<button class="overflow-hidden"><span>`, the clipping box is the offender) — is cut-off text (`textClip`); nested text that is hidden (`aria-hidden`, `inert`, zero-clipped), wholly past the edge (a translated carousel slide, an off-canvas drawer) or painted nowhere (a collapsed panel) is hidden on purpose and never counts; a box that clips text inside a `data-scroll-region` horizontal scroller is reported raw (no box-level test separates a scroller card from cut-off text, and the box-level exemption stays closed), so a scroller must not widen its ancestor: `ScrollCue`'s scroller is `relative`, so an absolute `.sr-only` descendant is contained by it instead of escaping to inflate the card, and no demo carries a `textClip` gap; a page `h1` that wraps onto a third line (`headingLines`); and two visible text boxes painted on top of each other (`textOverlap`). Exempt by design: an intentional ellipsis (`text-overflow: ellipsis`, the `truncate` surface); zero-clipped / `.sr-only` screen-reader labels (`clip-path: inset(50%)` or `clip: rect(0,0,0,0)` — their `overflow:hidden` is the hiding, not cut-off text; a `px` inset is measured against the box, never read as a percent); `pre`/`textarea`/`[role=dialog]` (as in `scrollCue`); text in a **different overlay layer** — a text box whose overlay root (its nearest `position: fixed|sticky` chrome such as the `AppHeader`, a `BottomNav` or a sticky action bar, or its nearest dialog/tooltip/menu/popover) differs from the other box's: chrome legitimately sits over the page's text, so a box is checked only against text in its own layer (two elements inside the same bar still collide); and `textOverlap` intersects the text's **painted** line fragments — the per-line rects of the own text nodes (a `Range` per node), clipped to the boxes of its overflow-hiding/scrolling ancestors (hidden text is never painted); the element's `getClientRects` stands in where no Range geometry exists (no layout) — not the element box — so a wrapping title's own lines never count as an overlap with their neighbours (including its own lines, inside a wrapping **block holder** like a `p` or `td` whose `getClientRects` is a single border box), and a truncated link or a scrolled-off table cell never "overlaps" what lies beyond its clip edge. No archetype is exempt from `headingLines`: a page whose real titles run long caps them itself (`transaction-document` clamps its title to two lines, full text kept in the DOM and the `title` tooltip).
- the page title is never squeezed narrow of its longest unbreakable word (`titleSqueeze`): the header actions row (`HeadingRow`'s shared classes, capped at 60% of a side-by-side row) must not crowd the title block past the width its words need, or the title wraps mid-token (`SO-2026-00053` splitting in a ~780px column). A squeezed title re-wraps, so the box alone and the text's own `scrollWidth` never see the break — the check measures each title word's natural width with a hidden probe at the heading's own font (family/size/weight/stretch/letter-spacing, `text-transform` applied) and fails when the longest word outgrows the heading's content box. Guarded exactly on `HeadingRow`'s `data-slot="heading-row-title"` marker — the `h1` rung (`PageHeader`, every shell through `PageFrame`) and the `NestedPageHeading` `h2` rung: one check, every heading row, by construction. Other headings (section headings, detail-panel titles) are not guarded — they legitimately narrow and wrap at word boundaries. Non-mobile only: a stacked row gives the title the full width, so there is nothing to squeeze.
- a card-stack page body (`data-page-body="stack"`, every `PageFrame body="stack"` shell) has no table, list (`ul`/`ol`/`dl`) or text block (`p`) bare on the canvas: each sits inside a raised surface (`data-surface="raised"`: `SectionCard`, `SurfaceFrame`, `StatTileRow`, the `detail-overview` rail/summary card) (`bareCanvas`). Toolbars, tab strips, navs and dialogs are not content. An intended bare block (the `transaction-document` progress strip) opts out with `data-bare-exempt` on it or an ancestor. Outermost offender only, at most five reported; a page that is one single `SurfaceFrame` is unaffected.
- a formatted money or percent fact is never rendered more than twice in the page's main content region (`<main>`, or `<body>` when the page has none; `duplicateFact`): the same number in three places (a rail, a stat strip, a summary line) is a layout smell, not content. It is a deliberately loose heuristic — only formatted figures are counted: money (a digit group with optional thousands/decimal separator followed by a currency symbol `€ £ $ ¥` or a 3-letter ISO code) and percent (a digit group followed by `%`), so a bare number, an order ID, an address line or a tracking number never matches (a fact written as a bare number is missed). Both locale spellings are counted — `1,234.50 €` and `1.234,50 €` — and the NBSP/figure space a real `Intl` emits before the symbol or `%` is normalised to one space so the two spellings of the same fact agree. The symbol is read only after the figure, so the en-US prefix form `$1,234.50` is never counted. Three kinds of repeat are data, not restatement, and are never counted: a figure that is not the element's **whole own text** (an optional leading `+`/`±` aside) — a rate inside label prose (`Erlöse 19 % USt`, `Vorsteuer 19 %`) and a figure with a trailing qualifier in the same text node (`7,3 % v. GL`) are label text; a fact meant as a value sits in its own element (the house value span) and stays counted; a **zero value** in either locale (`0 €`, `0,00 €`, `0,0 %`, `−0 %`), which repeats by nature; and a figure inside a **data-grid cell** (`td`, `[role=gridcell]`, `[role=cell]`, a table's total row included) — each cell is its own fact, equal values across cells are data. Outside grids the check stays strict: one non-zero figure as a value three times (rail, stat strip, summary line) still fails. A legitimate label/value repeat renders twice and passes; an *intended* restatement surface outside a grid — a reference demo's nested copy of the same record, a fixture-generated list — opts out with `data-fact-exempt` on the element or an ancestor (mirroring `data-scroll-region`): its figures are left out of the tally, so the same figure rendered three times outside the marker still fails. A distinct fact that coincides with another non-zero figure outside a grid (two different subtotals equal on one data set) is flagged; mark that one surface `data-fact-exempt` rather than widening the check. At most five findings are reported per run, with a count line for any further repeats.

**Real-window widths.** A real 14-inch MacBook Chrome window (browser chrome,
a side panel) is about 1133 x 739 CSS px, and `AppShell` then leaves a content
column near 780px — inside the 1024-1512 band where viewport breakpoints (`sm`,
`lg`) switch and no triad device lands. The same export carries
`laptop14Window` (1133 x 739, scale 2) and `widthSweep` (1024, 1133, 1280 at
height 739, same flags). They are **not delivery devices**: they stay out of
`devices` and `playwrightProjects`, get no pixel baselines and no contact-sheet
entry. `check:viewports` runs the invariants above (no column check) for every
`kind: "page"` archetype at each sweep width (the full-bleed marker check
included). A sweep finding with a ticket sits
in the script's own `SWEEP_GAPS`, keyed `<slug>@<width>:<code>`, so it never
downgrades that code at the triad.

Each run writes a contact sheet, `viewport-report/index.html` (gitignored), with
every page at the three devices side by side, failures framed red. An invariant
that fails donor-wide for a ticketed reason sits in the script's `KNOWN_GAPS`
with its ticket slug: it still runs and prints on every run, and the entry is
deleted when the ticket ships.

The checks themselves are one implementation, exported as
`design-baseline/testing/invariants` (`assertPageInvariants(page, device,
{ knownGaps })`): `check:viewports` calls it, and a consumer's Playwright suite
calls the same function per page and device rather than porting it
(`docs/PACKAGE.md`, gate 3).

**Pixel baselines.** On top of the invariants, every `kind: "page"` archetype
has one committed screenshot per device (`tests/screenshots/<device>/<slug>.png`,
Playwright `toHaveScreenshot()`, CSS-pixel scale, clock pinned). Pixels differ
between machines (fonts, antialiasing), so baselines are rendered and compared
**only inside one pinned image**, `PLAYWRIGHT_IMAGE` from
`design-baseline/testing/docker` (`mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579`,
the version `@playwright/test` is pinned to exactly). The screenshot config calls
`assertInPlaywrightImage()`, so a host run refuses. `npm run screenshots`
compares and prints the HTML report path (expected / actual / diff per failure);
`npm run screenshots:update` regenerates after an intended visual change, and the
new PNGs are reviewed in the PR diff. Both run through the package's
`design-baseline-playwright` bin, which runs any command in that image with the
project mounted; CI's `screenshots` job runs in the same image. A consumer
reuses the image, the bin and the device projects rather than inventing its own
(`docs/PACKAGE.md`, gate 3).

## Conventions

- **Path alias**: `@/` → `src/`. Configure in `tsconfig.json` and your bundler (vite or next).
- **Class composition**: always use `cn()` from `@/lib/utils` — `clsx` + `tailwind-merge` so conflicting utilities are resolved deterministically.
- **Variants**: when a component needs sizes or visual variants, reach for CVA (see `button.tsx`).
- **Forms**: `react-hook-form` + `zod` schema + shadcn `<Form>`. No `<form>` without RHF.
- **Toasts**: `sonner` is the only toast runtime (`import { toast } from "sonner"`); `AppShell` mounts its `<Toaster>` viewport.
- **Server vs client components** (Next.js): the layout primitives and most shadcn components are interactive — mark the files that import them with `"use client"`. `docs/PACKAGE.md` covers the Next wiring; per-leaf `"use client"` is a donor invariant (ADR-0006, `verify-exports` invariant 7), so the package's own files already carry it.

## Re-skin checklist

When applying the baseline to a new project with its own brand:

1. Edit `src/styles/tokens.css`:
   - Override `--primary`, `--secondary`, `--accent` (and dark variants) with the brand HSLs. The dark `--primary` keeps the light hue (±10°, saturation ≥ 30%).
   - Do **not** declare `--ring`, `--sidebar-primary`, `--sidebar-ring`, `--chart-*`, `--card`, `--sidebar-background` or any `--db-*` — the layer fixes them (see "Fixed roles").
   - Bind a project's own faces (`--font-sans` / `--font-mono`) by uncommenting the FONT BINDING block near the bottom — leave it commented to inherit the house faces.
   - Override `--radius` if the brand wants squared or pill-shaped UI.
   - Optionally set the brand roles (canvas, chrome, attention, marker, display face, surface radius) — see "Optional brand roles" above.
   - Leave `--success` / `--warning` alone unless the brand genuinely redefines
     them — they are semantic, not brand, and the donor defaults are already
     contrast-checked in both themes.
   - The `--status-{success,warning,danger,info,neutral}-{bg,fg}` pairs own the
     soft chip tier `Badge`/`Alert` status variants key off; the donor defaults
     are AA-verified in both themes. Re-skin the chip tier here — the roles
     (`--color-status-*`) live in the donor-owned layer, so the brand file is
     the only seam. `danger` has its own pair and is NOT `--destructive`:
     re-skinning the red independently is a deliberate decision, not a bug.
   - `--rating` is the quality/affordance ink (e.g. rating stars) — it lightens
     in `.dark` for on-surface legibility but carries no `-foreground` pair;
     override the donor default only if the brand's rating marker genuinely
     needs a different hue.
   - Tweak `--sidebar-foreground` / `--sidebar-accent*` / `--sidebar-border` if desired; the sidebar *surface* is the sunken step unless `--brand-chrome` is set.
2. Set the brand font in the project entry (Next: `next/font/google`; Vite: `<link>` in `index.html`) — for screenshot-baseline projects instead self-host the pinned Inter v20 latin woff2 (`@font-face` / `next/font/local`), as in PACKAGE.md's Gate 3 setup; the runtime Google link intermittently serves a different Inter build that shifts baseline pixels (CI run 41873948155).
3. Replace the `brand` and `appName` props on `<AppSidebar>` with real values.
4. Wire up `renderLink` to the project's router.
5. Plug in the project's auth (user menu, sign-out) via `<AppHeader right={...}>`.

No need to touch any file in `components/ui/` — the whole library re-skins automatically.
