import type { GeneratedQuestion, GeneratedQuestionnaire } from "@/lib/ai/questionnaire";
import {
  formatAnswerForDisplay,
  type AnswerMap,
  type AnswerValue,
} from "@/lib/share/answers";

export type ExportSubmission = {
  questionnaireTitle: string;
  submittedAt: string;
  versionPublishedAt?: string | null;
  questions: GeneratedQuestion[];
  answers: AnswerMap;
};

export function exportSubmissionJson(input: ExportSubmission): string {
  const pairs = input.questions
    .filter((q) => q.type !== "section")
    .map((question) => ({
      id: question.id,
      type: question.type,
      label: question.label,
      answer: (input.answers[question.id] ?? null) as AnswerValue,
    }));

  return JSON.stringify(
    {
      questionnaireTitle: input.questionnaireTitle,
      submittedAt: input.submittedAt,
      versionPublishedAt: input.versionPublishedAt ?? null,
      responses: pairs,
    },
    null,
    2,
  );
}

export function exportSubmissionMarkdown(input: ExportSubmission): string {
  const lines: string[] = [
    `# ${input.questionnaireTitle}`,
    "",
    `Submitted: ${formatTimestamp(input.submittedAt)}`,
  ];

  if (input.versionPublishedAt) {
    lines.push(
      `Questionnaire version published: ${formatTimestamp(input.versionPublishedAt)}`,
    );
  }

  lines.push("", "---", "");

  for (const question of input.questions) {
    if (question.type === "section") {
      lines.push(`## ${question.label}`);
      if (question.description) {
        lines.push("", question.description);
      }
      lines.push("");
      continue;
    }

    lines.push(`### ${question.label}`);
    if (question.description) {
      lines.push("", `_${question.description}_`);
    }
    lines.push(
      "",
      formatAnswerForDisplay(question, input.answers[question.id]),
      "",
    );
  }

  return lines.join("\n").trimEnd() + "\n";
}

export function exportSubmissionPlainText(input: ExportSubmission): string {
  return exportSubmissionMarkdown(input)
    .replace(/^#+\s*/gm, "")
    .replace(/\n{3,}/g, "\n\n");
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function buildExportPayload(
  questionnaire: Pick<GeneratedQuestionnaire, "title" | "questions">,
  answers: AnswerMap,
  submittedAt: string,
  versionPublishedAt?: string | null,
): ExportSubmission {
  return {
    questionnaireTitle: questionnaire.title,
    submittedAt,
    versionPublishedAt,
    questions: questionnaire.questions,
    answers,
  };
}
