---
key: Pk
slug: phone-kpi-summary
kind: phone-page
version: 1.0
promoted_from: see MANIFEST.json entry
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec — fleet-synthesis from two consumer shapes; design spec docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md)
status: locked
---

# Archetype Pk — phone-kpi-summary

A **read-only phone screen of headline figures**: a short stack of KPI tiles and
one chart card under them. Tapping a tile drills into that figure. It is the
phone surface's overview-by-numbers; the work surface's counterpart is
analytics-dashboard.

> **Binding.** The binding is the shipped, typed export — import
> `design-baseline/archetypes/phone-kpi-summary`. The prop surface is the API; the
> sandbox demo (`src/examples/phone-kpi-summary-demo.tsx`) is the gallery
> reference, viewed on its phone route.

## Roles

- **Tiles.** Each figure has a label, a pre-formatted value, an optional context
  line (a comparison, period or delta — a value never stands alone) and one
  drill-in action. The consumer formats the value and routes the drill-in. A tile
  is one touch target, at least 44px tall.
- **Chart card.** At most one, under the tiles, with a title and an optional
  one-line clarifier. The baseline ships no chart library; the consumer supplies
  the chart as the card's body, which must fit the phone column without
  scrolling sideways.
- **Read-only.** No action bar, no filters, no edit. Everything that changes the
  scope (period, segment) is a drill-in destination, not part of this screen.
- **Chrome.** The screen is a phone page: back header with the screen title,
  the phone surface's navigation, one column. It renders as the one phone archetype of its
  route and nothing else wraps it.

## States

The screen has four states, each shown in the demo: content, loading, empty
(no tiles and no chart) and error (with retry). Loading, empty and error render
through the shared state view, so their copy and layout match every list
archetype; copy is overridable per call site, never baked in a language.

## Forbidden

- A second chart card, a tile grid wider than one column, or a hand-built tile.
- Write actions or an action bar on this screen.
- A page importing the phone frame directly: the archetype is the shell.
