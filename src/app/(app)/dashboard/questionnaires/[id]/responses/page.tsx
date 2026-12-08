import Link from "next/link";
import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import {
  getActiveShareForQuestionnaire,
  getQuestionnaireForUser,
  listSubmissionsForQuestionnaire,
} from "@/lib/questionnaires/queries";

type PageProps = {
  params: Promise<{ id: string }>;
};

function statusLabel(status: "draft" | "published" | "disabled") {
  switch (status) {
    case "published":
      return "Live";
    case "disabled":
      return "Disabled";
    default:
      return "Draft";
  }
}

export default async function QuestionnaireResponsesPage({
  params,
}: PageProps) {
  const user = await requireUser();
  const { id } = await params;
  const questionnaire = await getQuestionnaireForUser(user.id, id);

  if (!questionnaire) {
    notFound();
  }

  const [submissions, share] = await Promise.all([
    listSubmissionsForQuestionnaire(user.id, id),
    getActiveShareForQuestionnaire(user.id, id),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/dashboard/questionnaires/${id}/share`}
          className="text-sm font-medium text-[var(--fb-sky-600)] hover:underline"
        >
          ← Share
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
              {questionnaire.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--fb-ink-700)]">Responses</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-[var(--fb-radius-sm)] bg-[var(--fb-sky-100)] px-2.5 py-1 text-xs font-medium text-[var(--fb-sky-600)]">
              {statusLabel(questionnaire.status)}
            </span>
            <Link
              href={`/dashboard/questionnaires/${id}/share`}
              className="font-medium text-[var(--fb-sky-600)] hover:underline"
            >
              Open share
            </Link>
          </div>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-[var(--fb-radius-lg)] border border-dashed border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-[var(--fb-ink-950)]">
            No responses yet
          </h2>
          <p className="mt-2 text-sm text-[var(--fb-ink-700)]">
            Share your link to start collecting answers.
          </p>
          {share?.shareUrl ? (
            <p className="mx-auto mt-4 max-w-md break-all rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-200)] bg-[var(--fb-paper)] px-3 py-2 text-left text-sm text-[var(--fb-ink-700)]">
              {share.shareUrl}
            </p>
          ) : (
            <Link
              href={`/dashboard/questionnaires/${id}/share`}
              className="mt-6 inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)]"
            >
              Publish & get link
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--fb-ink-200)] overflow-hidden rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)]">
          {submissions.map((submission) => (
            <li key={submission.id}>
              <Link
                href={`/dashboard/questionnaires/${id}/responses/${submission.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[var(--fb-sky-50)]"
              >
                <div>
                  <p className="font-medium text-[var(--fb-ink-950)]">
                    {new Date(submission.submitted_at).toLocaleString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                  {submission.preview ? (
                    <p className="mt-1 line-clamp-1 text-sm text-[var(--fb-ink-500)]">
                      {submission.preview}
                    </p>
                  ) : null}
                </div>
                <span className="text-sm text-[var(--fb-ink-500)]">View</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
