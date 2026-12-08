import Link from "next/link";
import { notFound } from "next/navigation";

import { ResponseExportBar } from "@/components/questionnaires/response-export-bar";
import { requireUser } from "@/lib/auth/session";
import { getSubmissionForUser } from "@/lib/questionnaires/queries";
import { formatAnswerForDisplay } from "@/lib/share/answers";
import { buildExportPayload } from "@/lib/share/export";

type PageProps = {
  params: Promise<{ id: string; submissionId: string }>;
};

export default async function SubmissionDetailPage({ params }: PageProps) {
  const user = await requireUser();
  const { id, submissionId } = await params;
  const submission = await getSubmissionForUser(user.id, id, submissionId);

  if (!submission) {
    notFound();
  }

  const payload = buildExportPayload(
    {
      title: submission.questionnaire.title,
      questions: submission.version.questions.questions,
    },
    submission.answers,
    submission.submitted_at,
    submission.version.published_at,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/dashboard/questionnaires/${id}/responses`}
          className="text-sm font-medium text-[var(--fb-sky-600)] hover:underline"
        >
          ← Back to responses
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
              {submission.questionnaire.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--fb-ink-700)]">
              Submitted{" "}
              {new Date(submission.submitted_at).toLocaleString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
                timeZoneName: "short",
              })}
            </p>
            <p className="text-[length:var(--fb-caption)] text-[var(--fb-ink-500)]">
              Version published{" "}
              {new Date(submission.version.published_at).toLocaleDateString(
                undefined,
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                },
              )}
            </p>
          </div>
          <ResponseExportBar
            payload={payload}
            fileBase={`response-${submission.id.slice(0, 8)}`}
          />
        </div>
      </div>

      <div className="space-y-5 rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-5 py-6">
        {submission.version.questions.questions.map((question) => {
          if (question.type === "section") {
            return (
              <div key={question.id} className="space-y-1 pt-2">
                <h2 className="text-[length:var(--fb-h2)] font-semibold text-[var(--fb-ink-950)]">
                  {question.label}
                </h2>
                {question.description ? (
                  <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-700)]">
                    {question.description}
                  </p>
                ) : null}
              </div>
            );
          }

          return (
            <div key={question.id} className="space-y-1">
              <h3 className="text-sm font-semibold text-[var(--fb-ink-950)]">
                {question.label}
              </h3>
              <p className="whitespace-pre-wrap text-[length:var(--fb-body)] text-[var(--fb-ink-700)]">
                {formatAnswerForDisplay(question, submission.answers[question.id])}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
