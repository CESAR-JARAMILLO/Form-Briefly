"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  publishQuestionnaire,
  setQuestionnaireSharing,
} from "@/lib/questionnaires/management";

type SharePanelProps = {
  questionnaireId: string;
  title: string;
  status: "draft" | "published" | "disabled";
  initialShareUrl: string | null;
  canPublish: boolean;
};

export function SharePanel({
  questionnaireId,
  title,
  status,
  initialShareUrl,
  canPublish,
}: SharePanelProps) {
  const router = useRouter();
  const [shareUrl, setShareUrl] = useState(initialShareUrl);
  const [currentStatus, setCurrentStatus] = useState(status);
  const [banner, setBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }

  function onPublish() {
    setBanner(null);
    startTransition(async () => {
      const result = await publishQuestionnaire(questionnaireId);
      if (result.error || !result.shareUrl) {
        setBanner(
          result.error ?? "Couldn’t publish. Your draft is unchanged — try again.",
        );
        return;
      }
      setShareUrl(result.shareUrl);
      setCurrentStatus("published");
      showToast("Published");
      router.refresh();
    });
  }

  async function onCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Copied");
    } catch {
      showToast("Couldn’t copy — select the link and copy manually.");
    }
  }

  function onToggle(enabled: boolean) {
    setBanner(null);
    const previous = currentStatus;
    setCurrentStatus(enabled ? "published" : "disabled");
    startTransition(async () => {
      const result = await setQuestionnaireSharing(questionnaireId, enabled);
      if (result.error) {
        setCurrentStatus(previous);
        setBanner(result.error);
        showToast(result.error);
        return;
      }
      if (result.status) {
        setCurrentStatus(result.status);
      }
      router.refresh();
    });
  }

  const isLive = currentStatus === "published";
  const hasLink = Boolean(shareUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <Link
            href={`/dashboard/questionnaires/${questionnaireId}`}
            className="text-sm font-medium text-[var(--fb-sky-600)] hover:underline"
          >
            ← Back to editor
          </Link>
          <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
            {title}
          </h1>
          <p className="text-sm text-[var(--fb-ink-700)]">Share with your client</p>
        </div>
        <StatusChip status={currentStatus} />
      </div>

      {banner ? (
        <p
          role="alert"
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-danger)]/30 bg-[var(--fb-danger-bg)] px-4 py-3 text-sm text-[var(--fb-danger)]"
        >
          {banner}
        </p>
      ) : null}

      {!hasLink ? (
        <div className="rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-5 py-6 space-y-4">
          <p className="text-[length:var(--fb-body)] text-[var(--fb-ink-700)]">
            Publishing creates a link your client can open without an account.
          </p>
          <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
            Clients who already opened an older link keep that version.
          </p>
          <button
            type="button"
            onClick={onPublish}
            disabled={pending || !canPublish}
            className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)] disabled:opacity-50"
          >
            {pending ? "Publishing…" : "Publish & get link"}
          </button>
          {!canPublish ? (
            <p className="text-sm text-[var(--fb-warning)]">
              Fix highlighted questions before publishing.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="space-y-5 rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-5 py-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--fb-ink-950)]">
                {isLive ? "Live" : "Disabled"}
              </p>
              <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
                {isLive
                  ? "Send this link by email or message."
                  : "Public link shows unavailable; historical responses stay saved."}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--fb-ink-950)]">
              <input
                type="checkbox"
                checked={isLive}
                disabled={pending}
                onChange={(event) => onToggle(event.target.checked)}
              />
              Enable link
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={shareUrl ?? ""}
              className="min-h-11 w-full flex-1 rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] bg-[var(--fb-paper)] px-3 py-2 text-sm text-[var(--fb-ink-950)]"
            />
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)]"
            >
              Copy link
            </button>
          </div>

          <div className="flex flex-wrap gap-3 text-sm">
            <button
              type="button"
              onClick={onPublish}
              disabled={pending || !canPublish}
              className="font-medium text-[var(--fb-sky-600)] hover:underline disabled:opacity-50"
            >
              Publish latest edits
            </button>
            <Link
              href={`/dashboard/questionnaires/${questionnaireId}`}
              className="font-medium text-[var(--fb-ink-700)] hover:underline"
            >
              Edit questionnaire
            </Link>
            <Link
              href={`/dashboard/questionnaires/${questionnaireId}/responses`}
              className="font-medium text-[var(--fb-ink-700)] hover:underline"
            >
              View responses
            </Link>
          </div>
        </div>
      )}

      {toast ? (
        <p
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-[var(--fb-radius-md)] bg-[var(--fb-ink-950)] px-4 py-2 text-sm text-white shadow-lg"
        >
          {toast}
        </p>
      ) : null}
    </div>
  );
}

function StatusChip({
  status,
}: {
  status: "draft" | "published" | "disabled";
}) {
  const label =
    status === "published" ? "Live" : status === "disabled" ? "Disabled" : "Draft";
  return (
    <span className="rounded-[var(--fb-radius-sm)] bg-[var(--fb-sky-100)] px-2.5 py-1 text-xs font-medium text-[var(--fb-sky-600)]">
      {label}
    </span>
  );
}
