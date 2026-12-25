---
key: Pdq
slug: phone-decision-queue
kind: phone-page
version: 1.1
promoted_from: brickshop-manager (page-level detail: /mobile/sourcing/triage - MobileSourcingTriage, TriageQueueView, MobileTriageLayout)
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec - single-consumer shape kept under the baseline-first rule; roadmap phone-surface-archetype-family)
status: locked
---

# Archetype Pdq — phone-decision-queue

A phone page where **one card fills the viewport and the operator decides it** by swipe or by tap, one card after another, until the queue is empty. It is the phone surface's answer to a triage list: the work is a sequence of binary-ish judgements, not a browse.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/phone-decision-queue`; the prop surface is the API and the sandbox demo (`src/examples/phone-decision-queue-demo.tsx`) is the gallery reference. This contract names roles only.

## When to use it (and when not)

- **Use** when the operator works through a queue of similar items and each needs one decision from a small fixed set, one at a time, on a phone.
- **Do not use** to browse or search a list (a lookup list), to read one record in depth (a detail stack), or to fill a form (a task form). More than three decisions per card belong to a different shape.

## Roles

1. **Active card.** Exactly one undecided item is shown, filling the space between the page header and the action bar. The page never scrolls; a card whose content is longer scrolls inside itself.
2. **Decisions.** The consumer defines one to three decisions. Each has an identity, a label and a swipe direction (left, right or up); the right swipe is the affirmative decision, the left the negative one, up the in-between one, and the swipe hint is tinted by that side. The left and right decisions sit in the action bar; an up decision is a full-width control under the card. A card with an up decision does not scroll its own content, since the vertical gesture is the swipe. Every decision is invocable two ways with the same result: dragging the card past a threshold in its direction, and tapping its labelled control in the action bar. A swipe is never the only way.
3. **Progress.** A line states how many items remain, of how many started.
4. **Undo.** Present only while the consumer holds a decision that can be taken back; it restores the last decided item as the active card. A failed undo shows its error inline above the action bar, like a failed decision.
5. **Async decision.** A decision is awaited. While it runs, its control shows pending and every other control is blocked; the card stays. If it fails, the error shows inline above the action bar, the card stays in place, and every decision remains available. The action bar never disappears on error.
6. **Empty queue.** When the last card is decided, the page shows a done state in place of the card and the action bar.
7. **Load states.** Loading and a load failure of the queue are owned by the route and rendered through the shared loading/empty/error state role; the failure offers a retry. An exhausted queue shows the empty state, which takes an optional single next-step action (`emptyAction`).

## Invariants

- Every tap target is at least 44px.
- A tap on a control inside the card reaches that control; the card starts a drag only after the pointer has moved a few pixels, and a cancelled touch never decides.
- The page does not scroll vertically; all four safe-area insets are honoured.
- From tablet width up the card and its controls keep to one column of at most 640px; the card still fills the height.
- The viewport-owning mode belongs to this archetype; a page never chooses it.
- The consumer owns the queue: the archetype removes nothing itself. The item leaves the queue when the consumer's decision handler succeeds.

## Forbidden

- A decision reachable only by swipe.
- More than three decisions per card, or two decisions on the same side.
- A second card visible at once, or a page-level scroll.
- Hand-rolling a swipe card on a phone route instead of this archetype.
