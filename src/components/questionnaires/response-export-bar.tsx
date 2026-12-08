"use client";

import { useState } from "react";

import {
  exportSubmissionJson,
  exportSubmissionMarkdown,
  type ExportSubmission,
} from "@/lib/share/export";

type ResponseExportBarProps = {
  payload: ExportSubmission;
  fileBase: string;
};

export function ResponseExportBar({
  payload,
  fileBase,
}: ResponseExportBarProps) {
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(exportSubmissionMarkdown(payload));
      showToast("Copied");
    } catch {
      showToast("Export failed. Try again.");
    }
  }

  function download(filename: string, contents: string, type: string) {
    try {
      const blob = new Blob([contents], { type });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
      showToast("Downloaded");
    } catch {
      showToast("Export failed. Try again.");
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-3 py-2 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
        >
          Copy
        </button>
        <button
          type="button"
          onClick={() =>
            download(
              `${fileBase}.md`,
              exportSubmissionMarkdown(payload),
              "text/markdown;charset=utf-8",
            )
          }
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-3 py-2 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
        >
          Export Markdown
        </button>
        <button
          type="button"
          onClick={() =>
            download(
              `${fileBase}.json`,
              exportSubmissionJson(payload),
              "application/json;charset=utf-8",
            )
          }
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-3 py-2 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
        >
          Export JSON
        </button>
      </div>
      {toast ? (
        <p
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-[var(--fb-radius-md)] bg-[var(--fb-ink-950)] px-4 py-2 text-sm text-white shadow-lg"
        >
          {toast}
        </p>
      ) : null}
    </>
  );
}
