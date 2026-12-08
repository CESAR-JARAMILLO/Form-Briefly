import Link from "next/link";

import { QuestionnaireActionsMenu } from "@/components/questionnaires/questionnaire-actions-menu";
import { requireUser } from "@/lib/auth/session";
import type { QuestionnaireListItem } from "@/lib/db/schema";
import {
  countSubmissionsByQuestionnaire,
  listQuestionnairesForUser,
} from "@/lib/questionnaires/queries";

function statusLabel(status: QuestionnaireListItem["status"]) {
  switch (status) {
    case "published":
      return "Live";
    case "disabled":
      return "Disabled";
    default:
      return "Draft";
  }
}

function primaryHref(
  item: QuestionnaireListItem,
  responseCount: number,
): string {
  if (item.status === "draft") {
    return `/dashboard/questionnaires/${item.id}`;
  }
  if (responseCount > 0) {
    return `/dashboard/questionnaires/${item.id}/responses`;
  }
  return `/dashboard/questionnaires/${item.id}/share`;
}

export default async function DashboardPage() {
  const user = await requireUser();

  let questionnaires: QuestionnaireListItem[] = [];
  let responseCounts: Record<string, number> = {};
  let loadError: string | null = null;

  try {
    questionnaires = await listQuestionnairesForUser(user.id);
    responseCounts = await countSubmissionsByQuestionnaire(
      user.id,
      questionnaires.map((item) => item.id),
    );
  } catch {
    loadError =
      "Could not load questionnaires. Confirm Supabase is configured and migrations are applied.";
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
            Questionnaires
          </h1>
          <p className="text-[var(--fb-ink-700)]">
            Create, review, and share client questionnaires from one place.
          </p>
        </div>
        <Link
          href="/dashboard/questionnaires/new"
          className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)]"
        >
          New questionnaire
        </Link>
      </div>

      {loadError ? (
        <p
          role="alert"
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-warning)]/30 bg-[var(--fb-warning-bg)] px-4 py-3 text-sm text-[var(--fb-warning)]"
        >
          {loadError}
        </p>
      ) : null}

      {questionnaires.length === 0 && !loadError ? (
        <div className="rounded-[var(--fb-radius-lg)] border border-dashed border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-6 py-16 text-center">
          <p className="text-2xl font-bold tracking-[-0.02em] text-[var(--fb-ink-950)]">
            FormBriefly
          </p>
          <h2 className="mt-4 text-lg font-semibold text-[var(--fb-ink-950)]">
            Create your first questionnaire
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--fb-ink-700)]">
            Describe a client in one prompt. We’ll draft the questions.
          </p>
          <Link
            href="/dashboard/questionnaires/new"
            className="mt-6 inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)]"
          >
            New questionnaire
          </Link>
        </div>
      ) : null}

      {questionnaires.length > 0 ? (
        <ul className="divide-y divide-[var(--fb-ink-200)] overflow-hidden rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)]">
          {questionnaires.map((item) => {
            const responseCount = responseCounts[item.id] ?? 0;
            return (
              <li key={item.id} className="flex items-center gap-3 px-5 py-4">
                <Link
                  href={primaryHref(item, responseCount)}
                  className="min-w-0 flex-1 hover:opacity-90"
                >
                  <p className="font-medium text-[var(--fb-ink-950)]">
                    {item.title}
                  </p>
                  <p className="text-sm text-[var(--fb-ink-500)]">
                    Updated{" "}
                    {new Date(item.updated_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {" · "}
                    {responseCount === 0
                      ? "No responses yet"
                      : `${responseCount} response${responseCount === 1 ? "" : "s"}`}
                  </p>
                </Link>
                <span className="rounded-[var(--fb-radius-sm)] bg-[var(--fb-sky-100)] px-2.5 py-1 text-xs font-medium text-[var(--fb-sky-600)]">
                  {statusLabel(item.status)}
                </span>
                <QuestionnaireActionsMenu id={item.id} status={item.status} />
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
