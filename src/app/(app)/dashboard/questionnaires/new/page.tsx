"use client";

import Link from "next/link";
import { useActionState } from "react";

import { createQuestionnaire } from "@/lib/questionnaires/actions";

export default function NewQuestionnairePage() {
  const [state, formAction, pending] = useActionState(createQuestionnaire, {});

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <p className="text-sm text-zinc-500">
          <Link href="/dashboard" className="hover:text-zinc-800">
            Questionnaires
          </Link>
          {" / "}
          New
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          New questionnaire
        </h1>
        <p className="text-zinc-600">
          Start a draft shell now. Prompt-based AI generation ships in the next
          engineering task.
        </p>
      </div>

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-800">Title</span>
          <input
            name="title"
            defaultValue="Untitled questionnaire"
            required
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-teal-700/30 focus:border-teal-700 focus:ring-2"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-800">
            Description (optional)
          </span>
          <textarea
            name="description"
            rows={3}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-teal-700/30 focus:border-teal-700 focus:ring-2"
          />
        </label>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {state.error}
          </p>
        ) : null}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {pending ? "Creating…" : "Create draft"}
          </button>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
