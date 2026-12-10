import * as React from "react";
import { PhoneDocumentView, type PhoneDocument } from "@/components/archetypes/phone-document-view";

/**
 * phone-document-view demo — monthly statements. `?state=` picks one documented
 * state so the gallery and check:viewports can show each: list (default),
 * list-loading, list-error, list-empty, open, open-loading, open-error.
 */

const DOCS: PhoneDocument[] = [
  { id: "m3", title: "March statement", meta: "PDF · 1.2 MB · 4 Apr" },
  { id: "m2", title: "February statement", meta: "PDF · 1.1 MB · 3 Mar" },
  { id: "m1", title: "January statement", meta: "PDF · 0.9 MB · 2 Feb" },
];

// A one-page PDF as a data URL: no network, renders in the browser's own viewer.
const PDF =
  "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgMjAwIDIwMF0+PmVuZG9iagp0cmFpbGVyPDwvUm9vdCAxIDAgUj4+CiUlRU9G";

function initialState(): string {
  const q = window.location.hash.split("?")[1] ?? window.location.search;
  return new URLSearchParams(q).get("state") ?? "list";
}

export function PhoneDocumentViewDemo(): React.ReactElement {
  const state = initialState();
  const [openId, setOpenId] = React.useState<string | null>(state.startsWith("open") ? "m3" : null);
  const doc = DOCS.find((d) => d.id === openId);
  const listProps = {
    isLoading: state === "list-loading",
    error: state === "list-error" ? new Error("Could not load documents") : undefined,
  };
  return (
    <PhoneDocumentView
      documents={state === "list-empty" ? [] : DOCS}
      {...listProps}
      onRetry={() => {}}
      onOpen={setOpenId}
      onClose={() => setOpenId(null)}
      open={
        doc
          ? {
              title: String(doc.title),
              url: PDF,
              isLoading: state === "open-loading",
              error: state === "open-error" ? new Error("The file could not be loaded") : undefined,
              onRetry: () => {},
            }
          : null
      }
    />
  );
}
