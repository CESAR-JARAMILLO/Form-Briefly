"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";

import { FormPreview } from "@/components/questionnaires/form-preview";
import {
  createEmptyQuestion,
  getDraftIssues,
  OPTION_TYPES,
  QUESTION_TYPE_LABELS,
  questionTypeSchema,
  type GeneratedQuestion,
  type GeneratedQuestionnaire,
  type QuestionType,
} from "@/lib/ai/questionnaire";
import { saveQuestionnaireDraft } from "@/lib/questionnaires/actions";

type QuestionnaireEditorProps = {
  id: string;
  status: "draft" | "published" | "disabled";
  originalPrompt: string | null;
  initial: GeneratedQuestionnaire;
};

type MobileTab = "edit" | "preview";

function statusLabel(status: QuestionnaireEditorProps["status"]) {
  switch (status) {
    case "published":
      return "Live";
    case "disabled":
      return "Disabled";
    default:
      return "Draft";
  }
}

export function QuestionnaireEditor({
  id,
  status,
  originalPrompt,
  initial,
}: QuestionnaireEditorProps) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description ?? "");
  const [questions, setQuestions] = useState<GeneratedQuestion[]>(
    initial.questions,
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({
      title: initial.title,
      description: initial.description ?? "",
      questions: initial.questions,
    }),
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const draft: GeneratedQuestionnaire = useMemo(
    () => ({
      title: title.trim() || "Untitled questionnaire",
      description: description.trim() || undefined,
      questions,
    }),
    [title, description, questions],
  );

  const dirty =
    JSON.stringify({
      title: draft.title,
      description: draft.description ?? "",
      questions: draft.questions,
    }) !== savedSnapshot;

  const issues = useMemo(() => getDraftIssues(draft), [draft]);
  const issuesById = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const issue of issues) {
      const list = map.get(issue.questionId) ?? [];
      list.push(issue.message);
      map.set(issue.questionId, list);
    }
    return map;
  }, [issues]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateQuestion(
    questionId: string,
    updater: (question: GeneratedQuestion) => GeneratedQuestion,
  ) {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId ? updater(question) : question,
      ),
    );
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    setQuestions((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  }

  function changeType(questionId: string, nextType: QuestionType) {
    updateQuestion(questionId, (question) => {
      const next: GeneratedQuestion = {
        ...question,
        type: nextType,
        required: nextType === "section" ? false : question.required,
      };

      if (OPTION_TYPES.has(nextType)) {
        const existing = (question.options ?? []).filter((o) => o.trim());
        next.options =
          existing.length > 0 ? existing : ["Option 1", "Option 2"];
      } else if (nextType === "yes_no") {
        next.options = undefined;
      }

      return next;
    });
  }

  function save() {
    setBanner(null);
    startTransition(async () => {
      const result = await saveQuestionnaireDraft({
        id,
        title: draft.title,
        description: draft.description,
        draft_structure: draft,
      });

      if (result.error) {
        setBanner(result.error);
        return;
      }

      setSavedSnapshot(
        JSON.stringify({
          title: draft.title,
          description: draft.description ?? "",
          questions: draft.questions,
        }),
      );
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
            <Link
              href="/dashboard"
              className="hover:text-[var(--fb-ink-950)]"
            >
              Questionnaires
            </Link>
            {" / "}
            Edit
          </p>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="Questionnaire title"
            className="w-full border-0 bg-transparent text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)] outline-none ring-[var(--fb-focus-ring)] focus:ring-2"
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            placeholder="Optional description shown to clients"
            aria-label="Questionnaire description"
            className="w-full resize-y rounded-[var(--fb-radius-sm)] border border-transparent bg-transparent px-0 py-1 text-[length:var(--fb-body-sm)] text-[var(--fb-ink-700)] outline-none ring-[var(--fb-focus-ring)] placeholder:text-[var(--fb-ink-500)] focus:border-[var(--fb-ink-200)] focus:px-2 focus:ring-2"
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-[var(--fb-radius-sm)] bg-[var(--fb-sky-100)] px-2.5 py-1 text-[length:var(--fb-caption)] font-medium text-[var(--fb-sky-600)]">
              {statusLabel(status)}
            </span>
            {dirty ? (
              <span className="text-[length:var(--fb-caption)] text-[var(--fb-warning)]">
                Unsaved changes
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!dirty || pending}
            className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-4 py-2.5 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)] disabled:opacity-50"
          >
            {pending ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            disabled={pending || issues.length > 0}
            title={
              issues.length > 0
                ? "Fix highlighted questions before publishing."
                : undefined
            }
            onClick={() => {
              if (issues.length > 0) return;
              if (!dirty) {
                window.location.href = `/dashboard/questionnaires/${id}/share`;
                return;
              }
              setBanner(null);
              startTransition(async () => {
                const result = await saveQuestionnaireDraft({
                  id,
                  title: draft.title,
                  description: draft.description,
                  draft_structure: draft,
                });
                if (result.error) {
                  setBanner(result.error);
                  return;
                }
                setSavedSnapshot(
                  JSON.stringify({
                    title: draft.title,
                    description: draft.description ?? "",
                    questions: draft.questions,
                  }),
                );
                window.location.href = `/dashboard/questionnaires/${id}/share`;
              });
            }}
            className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)] disabled:opacity-50"
          >
            Continue to share
          </button>
        </div>
      </div>

      {banner ? (
        <p
          role="alert"
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-danger)]/30 bg-[var(--fb-danger-bg)] px-4 py-3 text-sm text-[var(--fb-danger)]"
        >
          {banner}
        </p>
      ) : null}

      {issues.length > 0 ? (
        <p className="rounded-[var(--fb-radius-md)] border border-[var(--fb-warning)]/30 bg-[var(--fb-warning-bg)] px-4 py-3 text-sm text-[var(--fb-warning)]">
          Fix highlighted questions before publishing.
        </p>
      ) : null}

      {originalPrompt ? (
        <details className="rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-[var(--fb-ink-950)]">
            Prompt used
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-[length:var(--fb-body-sm)] text-[var(--fb-ink-700)]">
            {originalPrompt}
          </p>
        </details>
      ) : null}

      <div className="flex gap-2 lg:hidden">
        {(
          [
            ["edit", "Edit"],
            ["preview", "Preview"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMobileTab(value)}
            className={`flex-1 rounded-[var(--fb-radius-md)] px-3 py-2 text-sm font-medium ${
              mobileTab === value
                ? "bg-[var(--fb-sky-500)] text-white"
                : "border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] text-[var(--fb-ink-700)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div
          className={`space-y-4 ${mobileTab === "preview" ? "hidden lg:block" : ""}`}
        >
          {questions.map((question, index) => {
            const questionIssues = issuesById.get(question.id) ?? [];
            return (
              <article
                key={question.id}
                className="space-y-3 rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() => moveQuestion(index, -1)}
                      disabled={index === 0}
                      className="rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-2 py-1 text-xs disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() => moveQuestion(index, 1)}
                      disabled={index === questions.length - 1}
                      className="rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-2 py-1 text-xs disabled:opacity-40"
                    >
                      ↓
                    </button>
                    {questionIssues.length > 0 ? (
                      <span className="rounded-[var(--fb-radius-sm)] bg-[var(--fb-warning-bg)] px-2 py-0.5 text-[length:var(--fb-caption)] font-medium text-[var(--fb-warning)]">
                        Needs review
                      </span>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((current) => {
                          const copy = createEmptyQuestion(question.type);
                          return [
                            ...current.slice(0, index + 1),
                            {
                              ...copy,
                              label: question.label,
                              description: question.description,
                              required: question.required,
                              options: question.options
                                ? [...question.options]
                                : undefined,
                            },
                            ...current.slice(index + 1),
                          ];
                        })
                      }
                      className="text-[length:var(--fb-body-sm)] font-medium text-[var(--fb-ink-700)] hover:text-[var(--fb-ink-950)]"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((current) =>
                          current.filter((item) => item.id !== question.id),
                        )
                      }
                      className="text-[length:var(--fb-body-sm)] font-medium text-[var(--fb-danger)] hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[length:var(--fb-label)] font-medium text-[var(--fb-ink-950)]">
                    {question.type === "section" ? "Section title" : "Label"}
                  </span>
                  <input
                    value={question.label}
                    onChange={(event) =>
                      updateQuestion(question.id, (current) => ({
                        ...current,
                        label: event.target.value,
                      }))
                    }
                    className="w-full rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm outline-none ring-[var(--fb-focus-ring)] focus:border-[var(--fb-sky-500)] focus:ring-2"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-[length:var(--fb-label)] font-medium text-[var(--fb-ink-950)]">
                      Type
                    </span>
                    <select
                      value={question.type}
                      onChange={(event) =>
                        changeType(
                          question.id,
                          questionTypeSchema.parse(event.target.value),
                        )
                      }
                      className="w-full rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm outline-none ring-[var(--fb-focus-ring)] focus:border-[var(--fb-sky-500)] focus:ring-2"
                    >
                      {(
                        Object.entries(QUESTION_TYPE_LABELS) as [
                          QuestionType,
                          string,
                        ][]
                      ).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {question.type !== "section" ? (
                    <label className="flex items-end gap-2 pb-2 text-sm text-[var(--fb-ink-700)]">
                      <input
                        type="checkbox"
                        checked={question.required}
                        onChange={(event) =>
                          updateQuestion(question.id, (current) => ({
                            ...current,
                            required: event.target.checked,
                          }))
                        }
                        className="size-4 rounded border-[var(--fb-ink-300)] text-[var(--fb-sky-500)]"
                      />
                      Required
                    </label>
                  ) : null}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-[length:var(--fb-label)] font-medium text-[var(--fb-ink-950)]">
                    Helper text (optional)
                  </span>
                  <input
                    value={question.description ?? ""}
                    onChange={(event) =>
                      updateQuestion(question.id, (current) => ({
                        ...current,
                        description: event.target.value || undefined,
                      }))
                    }
                    className="w-full rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm outline-none ring-[var(--fb-focus-ring)] focus:border-[var(--fb-sky-500)] focus:ring-2"
                  />
                </label>

                {OPTION_TYPES.has(question.type) ? (
                  <div className="space-y-2">
                    <p className="text-[length:var(--fb-label)] font-medium text-[var(--fb-ink-950)]">
                      Options
                    </p>
                    {(question.options ?? []).map((option, optionIndex) => (
                      <div key={optionIndex} className="flex gap-2">
                        <input
                          value={option}
                          onChange={(event) =>
                            updateQuestion(question.id, (current) => {
                              const options = [...(current.options ?? [])];
                              options[optionIndex] = event.target.value;
                              return { ...current, options };
                            })
                          }
                          className="w-full rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm outline-none ring-[var(--fb-focus-ring)] focus:border-[var(--fb-sky-500)] focus:ring-2"
                        />
                        <button
                          type="button"
                          aria-label="Remove option"
                          onClick={() =>
                            updateQuestion(question.id, (current) => ({
                              ...current,
                              options: (current.options ?? []).filter(
                                (_, i) => i !== optionIndex,
                              ),
                            }))
                          }
                          className="rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-2 text-sm text-[var(--fb-danger)]"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateQuestion(question.id, (current) => ({
                          ...current,
                          options: [
                            ...(current.options ?? []),
                            `Option ${(current.options?.length ?? 0) + 1}`,
                          ],
                        }))
                      }
                      className="text-[length:var(--fb-body-sm)] font-medium text-[var(--fb-sky-600)] hover:underline"
                    >
                      Add option
                    </button>
                  </div>
                ) : null}

                {questionIssues.map((message) => (
                  <p
                    key={message}
                    className="text-[length:var(--fb-body-sm)] text-[var(--fb-danger)]"
                  >
                    {message}
                  </p>
                ))}
              </article>
            );
          })}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setQuestions((current) => [
                  ...current,
                  createEmptyQuestion("short_text"),
                ])
              }
              className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-4 py-2.5 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
            >
              Add question
            </button>
            <button
              type="button"
              onClick={() =>
                setQuestions((current) => [
                  ...current,
                  createEmptyQuestion("section"),
                ])
              }
              className="inline-flex items-center justify-center rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] bg-[var(--fb-surface)] px-4 py-2.5 text-sm font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
            >
              Add section
            </button>
          </div>
        </div>

        <div
          className={`lg:sticky lg:top-6 lg:self-start ${
            mobileTab === "edit" ? "hidden lg:block" : ""
          }`}
        >
          <FormPreview questionnaire={draft} />
        </div>
      </div>
    </div>
  );
}
