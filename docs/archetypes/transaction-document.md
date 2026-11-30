---
key: Td
slug: transaction-document
kind: page
version: 1.9
promoted_from: brickshop-manager
promoted_at: 2026-11-09
source_spec_version: n/a (no source spec — fleet-synthesis promotion from brickshop-manager's /orders/:id page and the transaction-documents mockup; ADR-0014)
status: locked
---

# Archetype Td — Transaction document

## Purpose

A **transaction-document** page shows one business document that moves money
and goods between two parties — a **sales order**, an **offer** (valuation and
offer phases), a **purchase order** — and tells the user the one thing to do
next. Its defining rule: **every fact has exactly one home.** The amount
charged appears in the ledger, not again in a summary card, a rail and a
header badge; the status appears once, beside the title.

Pick it over its neighbours (see `docs/CHOOSING-A-SURFACE.md`):

- **detail-overview (C)** — a record with free sections (a customer, a set, a
  lead). When the page is a document with a money table and a state machine,
  it is Td: C's free main column is exactly the room that lets a money fact
  land three times.
- **report (R)** / **print-statement (Pr)** — a finished document to read or
  print. Td is the live document that still moves through states.
- **form-page (B)** — creating or editing one entity's fields. Td edits only
  in place (a ledger cell, a fact's Change link); a full edit leaves to B.

ADR-0014 records why this is its own page archetype rather than a variant of
detail-overview, and its provenance.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/transaction-document`; the prop surface is the API and the sandbox demo (`src/examples/transaction-document-demo.tsx`) is the gallery reference.

---

## Structure

Five typed slots, each placed by the shell (ADR-0008). The header carries
the identity; the body is a **stack of section cards** on the canvas, one card
each for the next step, the ledger, the facts and (when present) the history
(ADR-0015). There is **no free content slot**: a fact that fits none of the
five is not on this page.

**1 — Identity (the header).** A short header: its title is set one step
below the display step and the body follows closely, so the next step and the
ledger reach the first screen. The title once, on at most **two lines**:
a longer title is clamped after the second line, and its full text stays
reachable (in the page and as the title's tooltip). Beside
it: the **document number** (never wraps, with a copy action), **one status**
and **at most one attention flag**. Under it: **one sentence** saying what the
document is, and the optional **document chain** — the related documents in
order (Lead › Valuation › Offer › Purchase order): the current document marked
as current, an existing document as a link, a step that doesn't exist yet as
plain text. Optionally, the document's own **progress**: one quiet ordered
line of lifecycle steps (Placed · Paid · Packed · Label created · Carrier scan
· Delivered), each done, current or pending, the current step emphasized. A step
may carry the date it was reached, shown after its name ("Placed 30.10."); a
step without a date shows its name only. A date shown on a step is that date's
one home — the facts don't repeat it.

**2 — Next step.** The first card, the page's **toned callout**, keyed to the document's current state: what happens
next, in one heading and an optional line, and the document's **one primary
action**, optionally joined by **at most two secondary actions** of this state
(a replacement label beside *Refresh tracking*). The heading and line sit on
the left, the actions on the right of the same row; on a narrow width the
actions wrap below the text. It is the **only** place a primary action renders. The panel has a
**tone**, keyed to the state — exhaustively: a routine step → *default*
(also the answer when no tone is given); a problem the user must resolve,
still recoverable (a parcel with no carrier scan) → *warning*; a failed or
blocked state (payment failed, order stuck) → *danger*; the document is
complete, nothing left to do → *success*. On warning and danger the heading
states the problem ("No carrier scan 8 days after the label was created"),
not the routine step. When the document belongs to a work queue, the panel
is keyed to the document's **workflow step** — the same typed step the list
page groups by (grouped-list "Work-queue variant"): its tone is the step's
tone and its heading defaults to the step's label, so a status reads the same
on the list and on the document. A step-keyed panel takes no tone of its own. Under it, the
**automatic side effects** of this state ("running alongside"): a declared list
of `{ label, state: done | pending | failed, link? }` — the invoice created on
payment, the marketplace updated on ship — shown as **one compact line** after
a quiet lead-in: an icon and label per effect, wrapping, each with its state
and link, never one row per effect. They live here, not in a sixth slot,
because they belong to the current state.

**3 — Ledger.** The one money table. Its **columns are declared per document
type**, each with a **priority**:

| Document | Columns |
|---|---|
| Sales order | Charged · Cost (then a Profit result line) |
| Offer | Their ask · Market · Max · Our offer · Profit |
| Purchase order | Cost · Expected market value · Expected margin |

A **read-only** and an **editable** mode: in the editable mode the columns
declared editable are inputs (the offer's *Our offer*), committing on leave or
Enter; an invalid entry stays marked until fixed or abandoned. Totals sit under
the lines. After the totals, an optional **result line** states the document's
outcome once — a label, one emphasized figure and a sub-line (Profit "39,99 €
· 22,7 % margin · target 20 %"), toned by its sign: positive for a profit, negative for a loss. A figure that is
only meaningful for the whole document (profit, margin) is the result line,
never a per-line column of empty cells.

**Lines are added and removed in the ledger** — never from the header menu or
by clearing a cell. When the consumer supports it, the ledger carries its own
add control (labelled for what it adds, e.g. *Add cost*) and a remove control
on each line; a line that can't be dropped (an item line) opts out of removal.
A line may carry a **media** mark — a small identifying image for the line
(a picture of the item), shown at one fixed small size before its name and
second identifier; a line without one reserves no space. A line may also carry its **own actions** (open its stock lot), rendered with
the line. A locked ledger shows neither add nor remove. A line's cell lock may show
compactly beside its figure, and a column lock on the ledger's header line, to keep the ledger short (see Locks).

**4 — Facts.** An auto-fitting grid of typed, locale-formatted values
(customer, dates, payment, address, channel). Related facts may form a
**group** instead: one block with a title, its lines and one quiet sub-line
(Ship to: name, address, then the email; Payment: method, then when it was
received; Documents: the invoice, then when it was created). Flat facts and
groups sit in the same grid; a document without groups renders as before.
Each fact or group may carry its own **Change** link or lock.

**5 — History.** The document's event log, **collapsed by default**.

**States.** Loading, error and not-found belong to the route: the shell
renders only a resolved document, so a half-loaded document never shows a
next step or a ledger it can't back.

**Header actions.** **Zero** primary and at most **two** secondary actions
inline; everything else goes behind the frame's overflow menu; a destructive
action only ever in that menu. A primary passed to the header anyway is
demoted to a secondary.

---

## Locks

Any slot (next step, ledger, facts) or single field (a fact, a ledger column,
one ledger cell) can be **locked**: it can't change on this page, for a stated **reason**, with
a **way out** — the link to where it *can* change ("Lines come from BrickLink —
change them there"; "Address locked — create a replacement label"). The
consumer supplies the locks, because they depend on status and sales channel;
the shell renders every lock the same way. A locked ledger is read-only; a
locked fact shows its lock instead of its Change link; a locked next step
shows its lock instead of the primary action. A **cell lock** closes one line's
cell in an editable column (an item's cost taken from its stock lot) while the
other lines stay editable: the cell shows its value read-only and the line
shows the lock, naming the column, with its reason and way out. A document
whose ledger must stay short may show locks **compactly**: a cell lock is a
lock mark inline to the left of the locked figure, on the figure's own line
(the row keeps one line); a column lock is a lock mark on the ledger card's
title line instead of a note row above the table. Either way the reason and
way out open from the mark (reachable by keyboard and touch, the reason also
read aloud without opening); the default keeps the full sentences.

---

## Responsive behaviour

- **The progress line takes the full width under the header.** It never
  shares a row with the header actions, so on a laptop-width window the
  lifecycle stays on one line; on a phone it may wrap.

- **The page sits in the document column.** On a wide screen the header and
  the cards stop at a readable width, so a line's amounts stay next to its
  label instead of drifting to the far edge. The width is the app's document
  column — one bound, which the wide-desk steps never widen (ADR-0015).
- **One card per section.** Next step, ledger, facts and history are each
  their own bordered card on the canvas with a gap between; the next-step card
  carries its tone fill as the callout, keeping the hairline border.
- **The ledger never scrolls sideways.** Columns stay inline by priority while
  they fit; a column that doesn't fit moves into a **second line inside each
  row**, labelled. On a phone a line reads as its label and first-priority
  amount, then the remaining columns underneath.
- **The phone pins the primary action** to the bottom of the screen while the
  page scrolls, outside every card; on wider screens it sits in the next-step
  card.
- The title takes at most two lines at every width; a longer one is clamped,
  its full text still in the page and in the title's tooltip.

---

## House style

- **Figures** — every amount renders in the canonical tabular figure style,
  right-aligned, formatted for the page's locale.
- **Status tones** — the status uses the neutral status role, the attention
  flag the warning role; the next-step panel's tone and the result line use
  the matching status surfaces; progress marks use success (done), primary
  (current) and muted (pending), each step's state spelled out for screen readers; side effects use success (done), muted (pending) and
  destructive (failed), each with its state spelled out for screen readers.
- **Tokens only** — no literal colours.

---

## Forbidden patterns

1. **A fact in two homes.** A total repeated in a summary card, a rail or a
   badge; a status repeated in the next-step panel; a date, payment or status
   restated in the summary sentence, which says only what the document is. The ledger owns money, the
   header owns status.
2. **A primary action outside the next-step panel** — in the header, in a
   ledger row, in a fact.
3. **A wall of header buttons.** More than two secondaries inline.
4. **A ledger that scrolls sideways** or hides a column without showing its
   value in the row's second line.
5. **A disabled control without a reason.** A field that can't change is a
   lock with a reason and a way out, never a silently greyed input.
6. **A free content section** appended to the shell.

---

## Acceptance gate

> **Axis-C (adoption-quality) checklist** — the canonical list a page adopting this
> archetype is scored against (see [`docs/ADOPTION-QUALITY.md`](../ADOPTION-QUALITY.md)).
> A page that composes this archetype's shell is **conformant** only when every
> REQUIRED box passes; one that fails any REQUIRED box is a 🔴 **wrapper adoption**,
> routed to the teardown ritual ([`DETAIL-PAGE-TEARDOWN-PLAYBOOK.md`](../DETAIL-PAGE-TEARDOWN-PLAYBOOK.md)).
> `adoptionQuality.score = REQUIRED passed ÷ REQUIRED applicable`; `wrapper = true`
> when score < 1.0. **[spine]** = the shared conformance spine **S1–S6** (single inset ·
> shell-not-hand-rolled · canonical states · atoms+tokens · aligned figures · brand
> primary), defined in [`docs/ADOPTION-QUALITY.md`](../ADOPTION-QUALITY.md).

**REQUIRED**

- [ ] **One transaction-document shell** owns the page: identity, next step,
      ledger, facts, history — no extra section.
- [ ] **One home per fact** — no amount or status rendered twice.
- [ ] **The primary action only in the next step**; header ≤ 2 secondaries
      inline.
- [ ] **Ledger columns declared for the document type**, with priorities.
- [ ] **Every non-editable field that a user would expect to edit is a lock**
      with a reason and a way out — down to a single ledger cell; never an
      input that rejects the edit.
- [ ] **Lines are added and removed inside the ledger**, not from the header
      menu and not by clearing a cell.
- [ ] **[spine] S1–S6**.

**SHOULD** (yellow, not red)

- [ ] The document chain links every related document that exists.
- [ ] Automatic side effects are declared, not narrated in the description.

---

## Version log

- **1.0** (2026-11-09) — initial contract: five slots, one home per fact, side
  effects in the next step, locks, per-type ledger columns with an editable
  mode; fleet-synthesis promotion from brickshop-manager; ADR-0014.
- **1.1** (2026-11-11) — cell locks (one line's cell in an editable column);
  lines added and removed inside the ledger, per-line actions; new REQUIRED
  box for add/remove in the ledger.
- **1.2** (2026-11-11) — mockup fidelity: bounded content column; ledger
  result line after the totals (the sales order's per-line Profit/Margin
  columns retire into it); next-step tone; identity progress line.
- **1.3** (2026-11-12) — section-card stack (ADR-0015): one card per section,
  the next-step card as the toned callout, the page in the document column
  (one width bound, no wide-desk steps).
- **1.4** (2026-11-16) — compact header and next step (operator mockup V2):
  the header title one step below the display step, a tighter gap to the
  body; the next step's actions share the heading's row (with up to
  two secondary actions) and wrap below it on narrow widths; side effects as
  one inline line; optional per-step progress dates; fact groups.
- **1.5** (2026-11-16) — the next step can be keyed to the document's workflow
  step (the grouped-list work-queue step model): tone and default heading come
  from the step. Additive.
- **1.6** (2026-11-17) — compact cell locks: a ledger may show a row's cell
  lock as a mark beside the figure, reason and way out opened from it.
  Additive; the default is unchanged.
- **1.7** (2026-11-18) — compact locks also move a column lock onto the
  ledger's title line and keep a locked cell's mark inline with its figure
  (one line per row); the identity progress line renders full width under
  the header instead of in the header's subtitle column. The progress move
  applies to every document; the lock changes only with the compact opt-in.
- **1.8** (2026-11-30) — a ledger line may carry a small identifying image
  before its name. Additive; a line without one is unchanged.
- **1.9** (2026-11-30) — the document title is capped at two lines: a
  longer title is clamped, its full text kept in the page and the tooltip.
  Replaces "never cut (it wraps)", which the page-heading two-line rule
  forbids.
