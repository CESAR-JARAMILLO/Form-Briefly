"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  deleteQuestionnaire,
  duplicateQuestionnaire,
  setQuestionnaireSharing,
} from "@/lib/questionnaires/management";

type QuestionnaireActionsMenuProps = {
  id: string;
  status: "draft" | "published" | "disabled";
};

export function QuestionnaireActionsMenu({
  id,
  status,
}: QuestionnaireActionsMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ error?: string } | void>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result && "error" in result && result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="relative" onClick={(event) => event.preventDefault()}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-2 py-1 text-xs font-medium text-[var(--fb-ink-700)] hover:bg-[var(--fb-paper)]"
        onClick={() => setOpen((value) => !value)}
      >
        More
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 min-w-[11rem] rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] py-1 shadow-lg"
        >
          <MenuButton
            disabled={pending}
            onClick={() => router.push(`/dashboard/questionnaires/${id}`)}
          >
            Edit
          </MenuButton>
          <MenuButton
            disabled={pending}
            onClick={() =>
              router.push(`/dashboard/questionnaires/${id}/responses`)
            }
          >
            View responses
          </MenuButton>
          <MenuButton
            disabled={pending}
            onClick={() =>
              router.push(`/dashboard/questionnaires/${id}/share`)
            }
          >
            Share
          </MenuButton>
          <MenuButton
            disabled={pending}
            onClick={() => run(() => duplicateQuestionnaire(id))}
          >
            Duplicate
          </MenuButton>
          {status !== "draft" ? (
            <MenuButton
              disabled={pending}
              onClick={() =>
                run(() =>
                  setQuestionnaireSharing(id, status !== "published"),
                )
              }
            >
              {status === "published" ? "Disable" : "Enable"}
            </MenuButton>
          ) : null}
          <MenuButton
            disabled={pending}
            danger
            onClick={() => {
              const confirmed = window.confirm(
                "Delete this questionnaire and all of its responses? This can’t be undone.",
              );
              if (!confirmed) return;
              run(() => deleteQuestionnaire(id));
            }}
          >
            Delete
          </MenuButton>
        </div>
      ) : null}
      {error ? (
        <p className="absolute right-0 top-full mt-1 whitespace-nowrap rounded bg-[var(--fb-danger-bg)] px-2 py-1 text-xs text-[var(--fb-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function MenuButton({
  children,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={`block w-full px-3 py-2 text-left text-sm hover:bg-[var(--fb-sky-50)] disabled:opacity-50 ${
        danger ? "text-[var(--fb-danger)]" : "text-[var(--fb-ink-950)]"
      }`}
    >
      {children}
    </button>
  );
}
