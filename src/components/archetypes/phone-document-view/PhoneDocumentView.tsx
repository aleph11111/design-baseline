"use client";
import * as React from "react";
import { FileText } from "lucide-react";
import { PhoneFrame } from "../../layout/PhoneFrame";
import { StateView } from "../../ui/state-view";
import { Button } from "../../ui/button";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

export interface PhoneDocument {
  id: string;
  title: React.ReactNode;
  /** One muted line under the title (date, size, kind). */
  meta?: React.ReactNode;
}

/** The opened document: a PDF address plus its own loading/error state. */
export interface PhoneOpenDocument {
  title: string;
  /** Address of the PDF; the browser renders it inline and Share sends it. */
  url: string;
  /**
   * A download address that asks the browser to save the file (the server
   * answers with an attachment header). Download uses it instead of `url`.
   * Without it, a cross-origin `url` opens in a new tab rather than saving.
   */
  downloadUrl?: string;
  /**
   * File name for the download. Default: the title plus `.pdf`. Honoured only
   * for same-origin or blob addresses; otherwise the server decides the name.
   */
  filename?: string;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
}

export interface PhoneDocumentViewLabels extends ListStateLabels {
  share?: string;
  download?: string;
  /** Shown inside the viewer when the browser cannot render a PDF inline. */
  openFallback?: string;
}

export interface PhoneDocumentViewProps {
  /** Header title of the list. Default "Documents". */
  title?: React.ReactNode;
  documents: PhoneDocument[];
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyMessage?: string;
  /** The open document; `null`/omitted shows the list. */
  open?: PhoneOpenDocument | null;
  onOpen: (id: string) => void;
  /** Closes the open document (the back control). */
  onClose: () => void;
  /** Back control on the list itself (leaving the document area). */
  onBack?: () => void;
  labels?: PhoneDocumentViewLabels;
}

type DownloadDoc = Pick<PhoneOpenDocument, "title" | "url" | "downloadUrl" | "filename">;

/** Share the PDF through the Web Share API; download it where sharing is unavailable. */
export async function shareOrDownload(doc: DownloadDoc): Promise<void> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: doc.title, url: doc.url });
      return;
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return; // the user dismissed the sheet
    }
  }
  download(doc);
}

function isSameOrigin(href: string): boolean {
  try {
    const u = new URL(href, window.location.href);
    return u.protocol === "blob:" || u.protocol === "data:" || u.origin === window.location.origin;
  } catch {
    return true;
  }
}

function download(doc: DownloadDoc) {
  const a = document.createElement("a");
  a.href = doc.downloadUrl ?? doc.url;
  a.rel = "noopener";
  // The `download` attribute is ignored cross-origin and the click then navigates the tab: keep the app open.
  if (!doc.downloadUrl && !isSameOrigin(doc.url)) a.target = "_blank";
  else a.download = doc.filename ?? `${doc.title}.pdf`;
  a.click();
}

/**
 * The phone surface's document list with an inline PDF view (ADR-0019). A list
 * of documents; opening one renders its PDF through the browser, with Share
 * (Web Share, download fallback) and Download in the pinned action bar.
 * Renders through `PhoneFrame`; a page renders this and nothing else.
 */
export function PhoneDocumentView({
  title = "Documents",
  documents,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  open,
  onOpen,
  onClose,
  onBack,
  labels,
}: PhoneDocumentViewProps): React.ReactElement {
  if (open) {
    const failed = open.error != null;
    const ready = !open.isLoading && !failed;
    return (
      <PhoneFrame
        title={open.title}
        back={{ onBack: onClose }}
        actions={{
          primary: { label: labels?.share ?? "Share", onClick: () => void shareOrDownload(open), disabled: !ready },
          secondary: { label: labels?.download ?? "Download", onClick: () => download(open), disabled: !ready },
        }}
      >
        {open.isLoading ? (
          <StateView variant="loading" message={labels?.loading} />
        ) : failed ? (
          <StateView
            variant="error"
            title={labels?.errorTitle}
            error={open.error}
            onRetry={open.onRetry}
            retryLabel={labels?.retry}
          />
        ) : (
          <object
            data={open.url}
            type="application/pdf"
            aria-label={open.title}
            data-slot="phone-document-viewer"
            className="h-[70dvh] w-full rounded-md border bg-card"
          >
            <a href={open.url} className="flex min-h-11 items-center justify-center text-sm underline">
              {labels?.openFallback ?? "Open PDF"}
            </a>
          </object>
        )}
      </PhoneFrame>
    );
  }

  const phase = resolveListState({ isLoading, error, isEmpty: documents.length === 0 });
  return (
    <PhoneFrame title={title} back={onBack ? { onBack } : undefined}>
      {phase !== "content" ? (
        <ListStateView phase={phase} error={error} onRetry={onRetry} labels={labels} emptyMessage={emptyMessage} />
      ) : (
        <ul data-slot="phone-document-list" className="divide-y rounded-lg border bg-card">
          {documents.map((d) => (
            <li key={d.id}>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpen(d.id)}
                className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-4 py-2 text-left font-normal"
              >
                <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.title}</span>
                  {d.meta && <span className="block truncate text-xs text-muted-foreground">{d.meta}</span>}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </PhoneFrame>
  );
}
