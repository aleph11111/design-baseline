---
key: Pt
slug: phone-thread
kind: phone-page
version: 1.0
promoted_from: behandlungskompass /portal/nachrichten; controlling-app plan comments (decided, later)
promoted_at: 2026-12-10
source_spec_version: 1.0
status: locked
---

# Archetype Pt — phone-thread

A **chronological message thread** on the phone surface: messages run oldest to newest with the newest at the bottom, and the composer is pinned in the action bar. Distinct from `feed-inbox` (a work-surface stream you skim and triage): a thread is a conversation you read to the end and answer.

> **Binding.** The baseline binding is the shipped, typed export — import `design-baseline/archetypes/phone-thread`; the thread page is the API, and the sandbox demo (`src/examples/phone-thread-demo.tsx`) is the gallery reference. This archetype is a `phone-page`: it renders through the phone frame, never the work-surface page frame (ADR-0019).

## Roles

- **Header** — the thread title and an optional back control.
- **Message list** — messages ordered oldest to newest; the newest sits at the bottom and the page opens scrolled to it. Each message has a side (own or other), a body, an optional sender name and an optional time. A message of the person's own can be *pending* (still sending) or *failed* (not sent, with a retry control).
- **Composer** — a text field pinned in the action bar with one send action. It stays visible in every state.
- **Send feedback** — while a send is in flight the send action shows pending and the field stays; a failed send shows its error inline above the field. The bar never disappears.
- **States** — loading, empty and error of the thread itself render through the shared state view.

## Rules

1. Order is chronological, oldest first. The consumer supplies the order; the archetype never sorts.
2. The composer is the only action bar content; the send action is disabled while the field is blank or a send is pending.
3. Every tap target is at least 44px.
4. The consumer owns data, sending and routing; the archetype owns layout and states.
