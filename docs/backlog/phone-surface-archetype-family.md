---
area: archetypes
kind: roadmap
opened: '2026-12-10'
status: active
scope:
  - phone-surface-*
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
stories:
  - phone-route-renders-one-phone-archetype
  - work-surface-readable-minimum-on-phone
  - phone-surface-lint-one-shell
  - controlling-reporting-on-phone
tickets:
  - phone-surface-phone-shell
  - phone-surface-device-policy
  - phone-surface-lint-design
  - phone-surface-launcher
  - phone-surface-lookup-list
  - phone-surface-detail-stack
  - phone-surface-task-form
  - phone-surface-kpi-summary
  - phone-surface-thread
  - phone-surface-decision-queue
  - phone-surface-document-view
phases:
  - name: a
    title: design-baseline shell, phone archetype family, device policy, lint
    tickets:
      - phone-surface-phone-shell
      - phone-surface-device-policy
      - phone-surface-lint-design
      - phone-surface-launcher
      - phone-surface-lookup-list
      - phone-surface-detail-stack
      - phone-surface-task-form
      - phone-surface-kpi-summary
      - phone-surface-thread
      - phone-surface-decision-queue
      - phone-surface-document-view
    spec_anchor: '### Phase A — design-baseline shell, family, device policy, lint'
  - name: b
    title: brickshop-manager pilot onto phone archetypes
    tickets: []
    open: true
    spec_anchor: '### Phase B — brickshop-manager pilot'
  - name: c
    title: behandlungskompass patient portal onto phone archetypes
    tickets: []
    open: true
    spec_anchor: '### Phase C — behandlungskompass patient portal'
  - name: d
    title: controlling-app reporting phone surface (read-only BI)
    tickets: []
    open: true
    spec_anchor: '### Phase D — controlling-app reporting phone surface'
---

# Phone surface archetype family for every design-baseline consumer

## Context

Operator decision 2026-12-10: every consumer gets a deliberate, curated PHONE surface (own route group, own shell, short task list) instead of making every desktop page work at phone width. Desktop/tablet "work surface" pages only owe a readable minimum on phones. design-baseline today ships only desktop `kind: page` archetypes under `src/components/archetypes/` and phone checks in `check:viewports` / `check:app-header-phone`, so every consumer pays a phone tax or hand-patches.

Evidence (survey 2026-12-10):

- **brickshop-manager**: phone route group `/mobile/*` + `/box-checker` + `/box-finder` (11 routes, `src/App.tsx:162-182`), now with the package BottomNav (#2061). 7 pages were forced onto desktop `kind: page` archetypes (#2056); 4 stay grandfathered because no archetype fits (open gap tickets below).
- **controlling-app** (FP&A, 49 pages, no phone surface): 42 of 126 visual snapshots are phone; 11 archived phone-only fix tickets on desktop pages (`visual-check-phone-nav-invariant-fails`, `pnl-builder-phone-layout-invariants-fail`, `planset-year-row-phone-width-overflow`, `asset-detail-phone-tap-target`, `phone-inline-action-links-tap-target`, ...); phoneToolbar / tapTargets / scrollCue / phoneNav invariants. Its phone version is REPORTING/BI-shaped: view numbers, asset status, KPIs, report PDFs; little interaction; plan comments possibly later.
- **behandlungskompass** (pinned design-baseline v0.55.2): patient portal is already phone-first with its own shell (`src/app/(portal)/portal/layout.tsx`, PortalNav bottom nav) but builds pages from desktop archetypes and patches by hand (rounded-2xl card override, hand-built sticky action bar `decision-form.tsx:11`, 390px gutter fix `portal-mobile-page-gutter`). Staff side is tablet (1180px dentist planning) + desktop.

## What to do

Scope, four workstreams (child tickets are filed per consumer once phases A–D unblock; each child links back via `roadmap: phone-surface-archetype-family`):

- [ ] **1. PhoneShell** in `src/components/layout/`: single column, header with back, BottomNav, sticky bottom action bar, safe-area insets.
- [ ] **2. Phone archetype family**, a new MANIFEST kind (e.g. `kind: phone-page`), one archetype per shape used by ≥2 consumers: launcher/home tiles; lookup list (search + pick); read-only detail card stack; task form with sticky primary action; KPI/report summary (tiles + chart card + drill); feed/thread (portal messages, future plan comments); one-at-a-time queue (brickshop triage); document view/share (PDF). Supersedes [[archetype-gap-launcher-tile-grid]], [[archetype-gap-phone-search-lookup-list]] and [[archetype-gap-swipe-triage-queue]] (discard those separately).
- [ ] **3. Device policy** in the viewport/screenshot testing (`check:viewports`): work-surface routes checked at desk27 / laptop14 / tablet (new tablet device ~1180px, touch tap targets kept) plus a readable-minimum invariant set at phone (no page overflow, nav reachable); drop phoneToolbar / scrollCue / phone filter-sheet requirements for work-surface pages; phone-surface routes checked strictly at phone. Consumers declare which routes are phone surface.
- [ ] **4. lint-design**: a phone-surface page must render exactly one phone archetype shell.

Phases:

- [ ] **A** design-baseline: shell + family + device policy (workstreams 1–4).
- [ ] **B** brickshop-manager pilot: move the 11 phone routes onto phone archetypes, retire its grandfathered entries.
- [ ] **C** behandlungskompass portal onto phone archetypes (after its design-baseline bump).
- [ ] **D** controlling-app: new reporting phone surface (read-only BI; plan comments later).

## Acceptance

- Phase A is done when `docs/archetypes/MANIFEST.json` lists the phone-page family and the gallery renders each phone archetype demo, phase-A tickets each carry their own testable acceptance.
- A phone-surface route that renders anything other than exactly one phone archetype shell fails lint-design.
- A work-surface route no longer fails any check for phoneToolbar, scrollCue or the phone filter sheet, and still fails on page overflow or an unreachable nav at phone width.
- Every consumer in phases B–D shows its phone surface on its own route group with no hand-built sticky action bar or card override left in the consumer.

## Related

- [[archetype-gap-launcher-tile-grid]] — superseded by this roadmap
- [[archetype-gap-phone-search-lookup-list]] — superseded by this roadmap
- [[archetype-gap-swipe-triage-queue]] — superseded by this roadmap
- [[phone-column-allocation-across-list-shapes]] — earlier phone layout rules for desktop list shapes
- [[phone-tap-targets-touch-density-default]] — tap-target invariant the tablet device keeps
- [[archetype-convergence]] — prior archetype roadmap
- [ADR-0003](/docs/adr/0003-adherence-lint-zero-dep-scanner.md) — adherence lint mechanism workstream 4 extends
