import * as React from "react";
import {
  PhoneDocumentView,
  type PhoneDocument,
} from "@/components/archetypes/phone-document-view";

/**
 * phone-document-view demo — monthly statements. `?state=` picks one documented
 * state so the gallery and check:viewports can show each: list (default),
 * list-loading, list-error, list-empty, open, open-loading, open-error, plus
 * upload (upload form, status badges in every tone; submit fails, file kept),
 * upload-success (intro text above the form, success note above the action),
 * upload-pending, and readonly (no open handler: plain rows, no viewer).
 */

const DOCS: PhoneDocument[] = [
  { id: "m3", title: "March statement", meta: "PDF · 1.2 MB · 4 Apr" },
  { id: "m2", title: "February statement", meta: "PDF · 1.1 MB · 3 Mar" },
  { id: "m1", title: "January statement", meta: "PDF · 0.9 MB · 2 Feb" },
];

// A one-page PDF as a data URL: no network, renders in the browser's own viewer.
const PDF =
  "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgMjAwIDIwMF0+PmVuZG9iagp0cmFpbGVyPDwvUm9vdCAxIDAgUj4+CiUlRU9G";

const UPLOADS: PhoneDocument[] = [
  {
    id: "u1",
    title: "Blood test results",
    meta: "Lab report · 4 Apr",
    status: { label: "Approved", tone: "success" },
  },
  {
    id: "u2",
    title: "Referral letter",
    meta: "Referral · 3 Apr",
    status: { label: "In review", tone: "info" },
  },
  {
    id: "u3",
    title: "Insurance card",
    meta: "Insurance · 2 Apr",
    status: { label: "Needs a new file", tone: "warning" },
  },
  {
    id: "u4",
    title: "Prescription scan",
    meta: "Prescription · 1 Apr",
    status: { label: "Rejected", tone: "danger" },
  },
  {
    id: "u5",
    title: "Consent form",
    meta: "Consent · 30 Mar",
    status: { label: "Received", tone: "neutral" },
  },
];

const CATEGORIES = [
  { value: "lab", label: "Lab report" },
  { value: "referral", label: "Referral" },
  { value: "insurance", label: "Insurance" },
];

function initialState(): string {
  const q = window.location.hash.split("?")[1] ?? window.location.search;
  const s = new URLSearchParams(q).get("state") ?? "list";
  // Shared phone-demo vocabulary (docs/archetypes/README.md) aliases the list-level views.
  return ["loading", "empty", "error"].includes(s) ? `list-${s}` : s;
}

export function PhoneDocumentViewDemo(): React.ReactElement {
  const state = initialState();
  const [openId, setOpenId] = React.useState<string | null>(
    state.startsWith("open") ? "m3" : null,
  );
  const [category, setCategory] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [failed, setFailed] = React.useState(false);
  const withUploads =
    state === "upload" ||
    state === "upload-pending" ||
    state === "upload-success" ||
    state === "readonly";
  const doc = DOCS.find((d) => d.id === openId);
  const listProps = {
    isLoading: state === "list-loading",
    error:
      state === "list-error"
        ? new Error("Could not load documents")
        : undefined,
  };
  return (
    <PhoneDocumentView
      documents={state === "list-empty" ? [] : withUploads ? UPLOADS : DOCS}
      intro={
        state === "upload" || state === "upload-success"
          ? "Your practice reviews every upload before anything is taken over."
          : undefined
      }
      upload={
        state === "upload" ||
        state === "upload-pending" ||
        state === "upload-success"
          ? {
              categories: CATEGORIES,
              category,
              onCategoryChange: setCategory,
              file,
              onFileChange: setFile,
              onSubmit: () => setFailed(true),
              pending: state === "upload-pending",
              error: failed ? "The upload failed. Try again." : undefined,
              success:
                state === "upload-success"
                  ? "Uploaded. Your practice will review it."
                  : undefined,
            }
          : undefined
      }
      {...listProps}
      onRetry={() => {}}
      onOpen={state === "readonly" || withUploads ? undefined : setOpenId}
      onClose={() => setOpenId(null)}
      open={
        doc
          ? {
              title: String(doc.title),
              url: PDF,
              isLoading: state === "open-loading",
              error:
                state === "open-error"
                  ? new Error("The file could not be loaded")
                  : undefined,
              onRetry: () => {},
            }
          : null
      }
    />
  );
}
