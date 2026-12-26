---
key: Pdv
slug: phone-document-view
kind: phone-page
version: 1.3
promoted_from: see MANIFEST.json
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec — fleet-synthesis promotion from the phone-surface archetype family design, docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md)
status: locked
---

# Archetype Pdv — phone-document-view

## Purpose

A **phone-document-view** page lets a person on the phone surface find a
document in a list and read it in place as a PDF, then pass it on. It is the
phone surface's answer to "open the report", where the work surface would offer
a download link and a new tab (ADR-0019).

Pick it over its neighbours (`docs/CHOOSING-A-SURFACE.md`):

- **a work-surface document page** (transaction-document, report) — a document
  built from fields and tables on a desktop. Pdv shows a finished file.
- **a phone list that opens a record** — when the thing opened is data, not a
  file, it is a different phone shape.

## Roles

1. **Document list.** One row per document: a title and one muted line of
   context. The whole row is the tap target. Opening a row replaces the list
   with the document.
2. **Inline document view.** The open document fills the page body, rendered by
   the browser's own PDF support. Where the browser cannot render it, the view
   offers an open link instead of a blank area.
3. **Share and download.** The pinned action bar holds exactly two actions:
   share (primary) and download (secondary). Share uses the platform share
   sheet where one exists and downloads the file where it does not. A person
   dismissing the share sheet is not an error. The page may supply a download
   address that asks the browser to save the file; download uses it. Without
   one, a file from another origin opens in a new tab instead of replacing the
   app. The file name is honoured only for same-origin or blob addresses;
   otherwise the server's own disposition decides the name.
4. **Back.** The header back control returns from the open document to the list.
   On the list it leaves the document area, if the page offers that.
5. **Document loading and error.** While the open document loads the body shows
   the shared loading view; if it fails, the shared error view with a retry.
   Both actions are disabled in either state; the bar never disappears.
6. **List loading, empty and error.** The list renders these through the shared
   list state view, the same copy and chrome as every list archetype.

7. **Upload form (optional).** Above the list: a category choice, a file choice
   and one submit action, pinned in the action bar. The submit is disabled until
   both a category and a file are chosen, and while a submit is in flight, where
   it shows its pending state. A failure is shown above the action and keeps the
   chosen file. A success note may be shown in the same place and is announced
   to assistive technology; when both are set, only the failure shows. The page
   may also give descriptive text above the form, which takes no action and is
   not shown without the form. Without the form the page is a plain list.
8. **Row status (optional).** A row may carry a status badge. Its text names the
   state, so it is never conveyed by colour alone.
9. **Read-only list (optional).** When the page gives no open handler, rows are
   plain and not tappable, and the viewer and share/download bar never appear.

## Rules

- The page renders exactly this shell and nothing around it.
- Every tap target is at least 44px.
- No new dependency: PDF rendering and sharing are the platform's.
- Default copy follows the project's language preset (English or German) and is
  overridable per call.

## Checks

`npm run check:viewports` visits the demo at the phone device, strictly.
