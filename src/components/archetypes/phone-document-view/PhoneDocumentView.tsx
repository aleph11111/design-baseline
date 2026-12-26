"use client";
import * as React from "react";
import { FileText } from "lucide-react";
import { PhoneFrame } from "../../layout/PhoneFrame";
import { StateView } from "../../ui/state-view";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { useLabels } from "../../../lib/labels";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

export interface PhoneDocument {
  id: string;
  title: React.ReactNode;
  /** One muted line under the title (date, size, kind). */
  meta?: React.ReactNode;
  /** A review state shown as a badge. The label names the state; tone only tints it. */
  status?: { label: string; tone?: PhoneDocumentStatusTone };
}

export type PhoneDocumentStatusTone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_VARIANT = {
  neutral: "secondary",
  success: "success",
  warning: "warning",
  danger: "destructive",
  info: "info",
} as const;

/** An upload form above the list: a category choice, a file choice, one submit pinned in the action bar. Controlled. */
export interface PhoneDocumentUpload {
  categories: { value: string; label: string }[];
  /** Selected category value; `""` = none chosen. */
  category: string;
  onCategoryChange: (value: string) => void;
  /** The chosen file; kept by the consumer, so a failed submit does not clear it. */
  file: File | null;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  pending?: boolean;
  /** The submit's error, shown above the action bar. */
  error?: React.ReactNode;
  /** The submit's success note, announced politely above the action bar. `error` wins when both are set. */
  success?: React.ReactNode;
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
  uploadCategory?: string;
  uploadCategoryPlaceholder?: string;
  uploadFile?: string;
  uploadSubmit?: string;
  uploadPending?: string;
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
  /** Opens a row. Omit for a read-only list: rows are not tappable and no viewer appears. */
  onOpen?: (id: string) => void;
  /** Closes the open document (the back control). Required whenever `open` can be set. */
  onClose?: () => void;
  /** Optional upload form above the list. */
  upload?: PhoneDocumentUpload;
  /** Descriptive text above the upload form; shown only with `upload`. Takes no action. */
  intro?: React.ReactNode;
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
  title,
  documents,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  open,
  onOpen,
  onClose,
  upload,
  intro,
  onBack,
  labels,
}: PhoneDocumentViewProps): React.ReactElement {
  const L = useLabels();
  const formId = React.useId();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const chosenFile = upload?.file ?? null;
  // Controlled file choice: a consumer reset (`file: null`) clears the native input too.
  React.useEffect(() => {
    if (!chosenFile && fileRef.current) fileRef.current.value = "";
  }, [chosenFile]);
  // A read-only list (no `onOpen`) never shows the viewer, whatever `open` says.
  if (open && onOpen) {
    const failed = open.error != null;
    const ready = !open.isLoading && !failed;
    return (
      <PhoneFrame
        title={open.title}
        back={{ onBack: onClose ?? (() => {}) }}
        actions={{
          primary: { label: labels?.share ?? L.share, onClick: () => void shareOrDownload(open), disabled: !ready },
          secondary: { label: labels?.download ?? L.download, onClick: () => download(open), disabled: !ready },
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
              {labels?.openFallback ?? L.openPdf}
            </a>
          </object>
        )}
      </PhoneFrame>
    );
  }

  const phase = resolveListState({ isLoading, error, isEmpty: documents.length === 0 });
  const uploadReady = !!upload && !!upload.category && !!upload.file && !upload.pending;
  return (
    <PhoneFrame
      title={title ?? L.documents}
      back={onBack ? { onBack } : undefined}
      actions={
        upload
          ? {
              primary: {
                label: upload.pending ? (labels?.uploadPending ?? L.uploading) : (labels?.uploadSubmit ?? L.upload),
                type: "submit",
                form: formId,
                pending: upload.pending,
                disabled: !uploadReady,
              },
              error: upload.error,
              lead:
                upload.success && !upload.error ? (
                  <div role="status" className="text-sm text-status-success-fg">
                    {upload.success}
                  </div>
                ) : undefined,
            }
          : undefined
      }
    >
      {upload && intro && (
        <p data-slot="phone-document-intro" className="mb-4 text-sm text-muted-foreground">
          {intro}
        </p>
      )}
      {upload && (
        <form
          id={formId}
          data-slot="phone-document-upload"
          onSubmit={(e) => {
            e.preventDefault();
            if (uploadReady) upload.onSubmit();
          }}
          className="mb-4 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${formId}-category`}>{labels?.uploadCategory ?? L.category}</Label>
            <select
              id={`${formId}-category`}
              value={upload.category}
              onChange={(e) => upload.onCategoryChange(e.target.value)}
              disabled={upload.pending}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
            >
              <option value="" disabled>
                {labels?.uploadCategoryPlaceholder ?? L.chooseCategory}
              </option>
              {upload.categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${formId}-file`}>{labels?.uploadFile ?? L.file}</Label>
            <Input
              id={`${formId}-file`}
              ref={fileRef}
              type="file"
              size="lg"
              disabled={upload.pending}
              onChange={(e) => upload.onFileChange(e.target.files?.[0] ?? null)}
              className="h-auto min-h-11 py-2"
            />
          </div>
        </form>
      )}
      {phase !== "content" ? (
        <ListStateView phase={phase} error={error} onRetry={onRetry} labels={labels} emptyMessage={emptyMessage} />
      ) : (
        <ul data-slot="phone-document-list" className="divide-y rounded-surface border bg-card">
          {documents.map((d) => {
            const row = (
              <>
                <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.title}</span>
                  {d.meta && <span className="block truncate text-xs text-muted-foreground">{d.meta}</span>}
                </span>
                {d.status && <Badge variant={TONE_VARIANT[d.status.tone ?? "neutral"]}>{d.status.label}</Badge>}
              </>
            );
            return (
              <li key={d.id}>
                {onOpen ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onOpen(d.id)}
                    className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-4 py-2 text-left font-normal"
                  >
                    {row}
                  </Button>
                ) : (
                  <div className="flex min-h-14 items-center gap-3 px-4 py-2">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </PhoneFrame>
  );
}
