import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import type { QuestionnaireListItem } from "@/lib/db/schema";
import { listQuestionnairesForUser } from "@/lib/questionnaires/queries";

function statusLabel(status: QuestionnaireListItem["status"]) {
  switch (status) {
    case "published":
      return "Published";
    case "disabled":
      return "Disabled";
    default:
      return "Draft";
  }
}

export default async function DashboardPage() {
  const user = await requireUser();

  let questionnaires: QuestionnaireListItem[] = [];
  let loadError: string | null = null;

  try {
    questionnaires = await listQuestionnairesForUser(user.id);
  } catch {
    loadError =
      "Could not load questionnaires. Confirm Supabase is configured and migrations are applied.";
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Questionnaires
          </h1>
          <p className="text-zinc-600">
            Create, review, and share client questionnaires from one place.
          </p>
        </div>
        <Link
          href="/dashboard/questionnaires/new"
          className="inline-flex items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-900"
        >
          New questionnaire
        </Link>
      </div>

      {loadError ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          {loadError}
        </p>
      ) : null}

      {questionnaires.length === 0 && !loadError ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-medium text-zinc-950">
            No questionnaires yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
            Create your first draft now. AI generation from a prompt lands in
            the next build step.
          </p>
          <Link
            href="/dashboard/questionnaires/new"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-900"
          >
            Create a questionnaire
          </Link>
        </div>
      ) : null}

      {questionnaires.length > 0 ? (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          {questionnaires.map((item) => (
            <li key={item.id}>
              <Link
                href={`/dashboard/questionnaires/${item.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-zinc-50"
              >
                <div>
                  <p className="font-medium text-zinc-950">{item.title}</p>
                  <p className="text-sm text-zinc-500">
                    Updated{" "}
                    {new Date(item.updated_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {statusLabel(item.status)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
