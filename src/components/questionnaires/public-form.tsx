"use client";

import { useMemo, useRef, useState, useTransition } from "react";

import type { GeneratedQuestionnaire } from "@/lib/ai/questionnaire";
import { submitPublicForm } from "@/lib/share/actions";

type PublicFormProps = {
  token: string;
  title: string;
  description: string | null;
  questions: GeneratedQuestionnaire["questions"];
};

type AnswersState = Record<string, string | number | boolean | string[]>;

export function PublicForm({
  token,
  title,
  description,
  questions,
}: PublicFormProps) {
  const retryKeyRef = useRef(crypto.randomUUID());
  const [answers, setAnswers] = useState<AnswersState>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  const answerable = useMemo(
    () => questions.filter((q) => q.type !== "section"),
    [questions],
  );

  function setAnswer(questionId: string, value: AnswersState[string]) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setFieldErrors((prev) => {
      if (!prev[questionId]) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBanner(null);
    startTransition(async () => {
      const result = await submitPublicForm({
        token,
        retryKey: retryKeyRef.current,
        answers,
      });

      if (result.ok) {
        setDone(true);
        return;
      }

      setFieldErrors(result.fieldErrors ?? {});
      setBanner(
        result.error ??
          "We couldn’t send your answers. Check your connection and try again.",
      );

      const firstInvalid = result.fieldErrors
        ? answerable.find((q) => result.fieldErrors?.[q.id])
        : null;
      if (firstInvalid) {
        document
          .getElementById(`field-${firstInvalid.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  if (done) {
    return (
      <div className="rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-6 py-12 text-center sm:px-10">
        <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
          Thanks — your answers were sent.
        </h1>
        <p className="mt-3 text-[length:var(--fb-body)] text-[var(--fb-ink-700)]">
          You can close this page.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-8 rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-5 py-8 sm:px-8"
      noValidate
    >
      <div className="space-y-2">
        <h1 className="text-[1.5rem] font-semibold tracking-tight text-[var(--fb-ink-950)] sm:text-[length:var(--fb-h1)]">
          {title}
        </h1>
        {description ? (
          <p className="text-[length:var(--fb-body)] text-[var(--fb-ink-700)]">
            {description}
          </p>
        ) : null}
        <p className="text-[length:var(--fb-caption)] text-[var(--fb-ink-500)]">
          <span aria-hidden>*</span> Required
        </p>
      </div>

      {banner ? (
        <p
          role="alert"
          className="rounded-[var(--fb-radius-md)] border border-[var(--fb-danger)]/30 bg-[var(--fb-danger-bg)] px-4 py-3 text-sm text-[var(--fb-danger)]"
        >
          {banner}
        </p>
      ) : null}

      <div className="space-y-6">
        {questions.map((question) => {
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

          const error = fieldErrors[question.id];
          return (
            <div
              key={question.id}
              id={`field-${question.id}`}
              className="space-y-2"
            >
              <div className="space-y-1">
                <label
                  htmlFor={`input-${question.id}`}
                  className="block text-[1.05rem] font-semibold text-[var(--fb-ink-950)]"
                >
                  {question.label}
                  {question.required ? (
                    <span className="ml-1 text-[var(--fb-danger)]">*</span>
                  ) : null}
                </label>
                {question.description ? (
                  <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
                    {question.description}
                  </p>
                ) : null}
              </div>
              <FieldControl
                question={question}
                value={answers[question.id]}
                error={error}
                onChange={(value) => setAnswer(question.id, value)}
              />
              {error ? (
                <p
                  className="text-[length:var(--fb-body-sm)] text-[var(--fb-danger)]"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 -mx-5 border-t border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-5 py-4 sm:static sm:mx-0 sm:border-0 sm:px-0 sm:py-0">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--fb-sky-600)] disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Sending…" : "Submit answers"}
        </button>
        <p className="mt-3 text-[length:var(--fb-caption)] text-[var(--fb-ink-500)]">
          Your answers go only to the person who sent this form.
        </p>
      </div>
    </form>
  );
}

function FieldControl({
  question,
  value,
  error,
  onChange,
}: {
  question: GeneratedQuestionnaire["questions"][number];
  value: AnswersState[string] | undefined;
  error?: string;
  onChange: (value: AnswersState[string]) => void;
}) {
  const inputClass = `min-h-11 w-full rounded-[var(--fb-radius-sm)] border bg-white px-3 py-2 text-[length:var(--fb-body)] text-[var(--fb-ink-950)] outline-none focus:ring-2 focus:ring-[var(--fb-focus-ring)] ${
    error ? "border-[var(--fb-danger)]" : "border-[var(--fb-ink-200)]"
  }`;

  switch (question.type) {
    case "long_text":
      return (
        <textarea
          id={`input-${question.id}`}
          rows={4}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "single_choice":
      return (
        <div
          className="space-y-2"
          role="radiogroup"
          aria-labelledby={`input-${question.id}`}
        >
          <span id={`input-${question.id}`} className="sr-only">
            {question.label}
          </span>
          {(question.options ?? []).map((option) => {
            const selected = value === option;
            return (
              <label
                key={option}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--fb-radius-sm)] border px-3 py-2 text-sm ${
                  selected
                    ? "border-[var(--fb-sky-500)] bg-[var(--fb-sky-50)]"
                    : "border-[var(--fb-ink-200)]"
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  checked={selected}
                  onChange={() => onChange(option)}
                />
                {option}
              </label>
            );
          })}
        </div>
      );
    case "multiple_choice": {
      const selected = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-2">
          {(question.options ?? []).map((option) => {
            const checked = selected.includes(option);
            return (
              <label
                key={option}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--fb-radius-sm)] border px-3 py-2 text-sm ${
                  checked
                    ? "border-[var(--fb-sky-500)] bg-[var(--fb-sky-50)]"
                    : "border-[var(--fb-ink-200)]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    onChange(
                      checked
                        ? selected.filter((item) => item !== option)
                        : [...selected, option],
                    );
                  }}
                />
                {option}
              </label>
            );
          })}
        </div>
      );
    }
    case "dropdown":
      return (
        <select
          id={`input-${question.id}`}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="" disabled>
            Select…
          </option>
          {(question.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    case "yes_no":
      return (
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Yes", value: true },
            { label: "No", value: false },
          ].map((option) => {
            const selected = value === option.value;
            return (
              <button
                key={option.label}
                type="button"
                className={`min-h-11 rounded-[var(--fb-radius-sm)] border px-3 py-2 text-sm font-medium ${
                  selected
                    ? "border-[var(--fb-sky-500)] bg-[var(--fb-sky-50)] text-[var(--fb-sky-600)]"
                    : "border-[var(--fb-ink-200)] text-[var(--fb-ink-700)]"
                }`}
                onClick={() => onChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      );
    case "number":
      return (
        <input
          id={`input-${question.id}`}
          type="number"
          inputMode="decimal"
          className={inputClass}
          value={typeof value === "number" || typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "email":
      return (
        <input
          id={`input-${question.id}`}
          type="email"
          autoComplete="email"
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "url":
      return (
        <input
          id={`input-${question.id}`}
          type="url"
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "date":
      return (
        <input
          id={`input-${question.id}`}
          type="date"
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "rating":
      return (
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label={question.label}
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const selected = value === n;
            return (
              <button
                key={n}
                type="button"
                className={`flex h-11 w-11 items-center justify-center rounded-[var(--fb-radius-sm)] border text-sm font-medium ${
                  selected
                    ? "border-[var(--fb-sky-500)] bg-[var(--fb-sky-500)] text-white"
                    : "border-[var(--fb-ink-200)] text-[var(--fb-ink-700)]"
                }`}
                onClick={() => onChange(n)}
              >
                {n}
              </button>
            );
          })}
        </div>
      );
    case "short_text":
    default:
      return (
        <input
          id={`input-${question.id}`}
          type="text"
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}
