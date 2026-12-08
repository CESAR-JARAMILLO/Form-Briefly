"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";

import { generateQuestionnaire } from "@/lib/questionnaires/actions";

export default function NewQuestionnairePage() {
  const [state, formAction, pending] = useActionState(generateQuestionnaire, {});
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.code === "missing_prompt") {
      textareaRef.current?.focus();
    }
  }, [state]);

  return (
    <div className="mx-auto max-w-[45rem] space-y-6">
      <div className="space-y-1">
        <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
          <Link href="/dashboard" className="hover:text-[var(--fb-ink-950)]">
            Questionnaires
          </Link>
          {" / "}
          New
        </p>
        <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
          New questionnaire
        </h1>
        <p className="text-[var(--fb-ink-700)]">
          Describe a client in one prompt. We’ll draft the questions.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <label className="block space-y-2">
          <span className="text-[length:var(--fb-label)] font-medium text-[var(--fb-ink-950)]">
            Describe your client and what you need
          </span>
          <span className="block text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
            Include your services and the client’s business when you can.
          </span>
          <textarea
            ref={textareaRef}
            name="prompt"
            rows={8}
            required
            disabled={pending}
            placeholder="I’m a marketing agency helping an online clothing store get more leads and sales."
            className="w-full rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-4 py-3 text-sm text-[var(--fb-ink-950)] outline-none ring-[var(--fb-focus-ring)] placeholder:text-[var(--fb-ink-500)] focus:border-[var(--fb-sky-500)] focus:ring-2 disabled:opacity-60"
          />
        </label>

        <p className="text-[length:var(--fb-caption)] text-[var(--fb-ink-500)]">
          Your prompt is sent to an AI provider to generate questions. Client
          answers are not.
        </p>

        {state.error ? (
          <p
            role="alert"
            className={`rounded-[var(--fb-radius-md)] border px-4 py-3 text-sm ${
              state.code === "rate_limited"
                ? "border-[var(--fb-warning)]/30 bg-[var(--fb-warning-bg)] text-[var(--fb-warning)]"
                : "border-[var(--fb-danger)]/30 bg-[var(--fb-danger-bg)] text-[var(--fb-danger)]"
            }`}
          >
            {state.error}
          </p>
        ) : null}

        {pending ? (
          <p
            className="animate-pulse rounded-[var(--fb-radius-md)] border border-[var(--fb-sky-100)] bg-[var(--fb-sky-50)] px-4 py-3 text-sm text-[var(--fb-sky-600)]"
            aria-live="polite"
          >
            Generating questions… This can take a few seconds.
          </p>
        ) : null}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)] disabled:opacity-60"
          >
            {pending ? "Generating…" : "Generate questionnaire"}
          </button>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[var(--fb-ink-700)] hover:text-[var(--fb-ink-950)]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
