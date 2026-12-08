import type { GeneratedQuestionnaire } from "@/lib/ai/questionnaire";

type FormPreviewProps = {
  questionnaire: GeneratedQuestionnaire;
  className?: string;
};

export function FormPreview({ questionnaire, className }: FormPreviewProps) {
  return (
    <div
      className={
        className ??
        "rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)]"
      }
    >
      <div className="border-b border-[var(--fb-ink-200)] bg-[var(--fb-sky-50)] px-4 py-2.5 text-[var(--fb-caption)] font-medium text-[var(--fb-sky-600)]">
        Preview — answers aren’t saved.
      </div>
      <div
        className="pointer-events-none space-y-6 p-5 sm:p-6"
        aria-hidden={false}
      >
        <div className="space-y-2">
          <h2 className="text-[length:var(--fb-h2)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
            {questionnaire.title || "Untitled questionnaire"}
          </h2>
          {questionnaire.description ? (
            <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-700)]">
              {questionnaire.description}
            </p>
          ) : null}
          <p className="text-[length:var(--fb-caption)] text-[var(--fb-ink-500)]">
            <span aria-hidden>*</span> Required
          </p>
        </div>

        <div className="space-y-5">
          {questionnaire.questions.map((question) => {
            if (question.type === "section") {
              return (
                <div key={question.id} className="space-y-1 pt-2">
                  <h3 className="text-[length:var(--fb-h2)] font-semibold text-[var(--fb-ink-950)]">
                    {question.label}
                  </h3>
                  {question.description ? (
                    <p className="text-[length:var(--fb-body-sm)] text-[var(--fb-ink-700)]">
                      {question.description}
                    </p>
                  ) : null}
                </div>
              );
            }

            return (
              <div key={question.id} className="space-y-2">
                <label className="block space-y-1">
                  <span className="text-[1.05rem] font-semibold text-[var(--fb-ink-950)]">
                    {question.label}
                    {question.required ? (
                      <span className="ml-1 text-[var(--fb-danger)]">*</span>
                    ) : null}
                  </span>
                  {question.description ? (
                    <span className="block text-[length:var(--fb-body-sm)] text-[var(--fb-ink-500)]">
                      {question.description}
                    </span>
                  ) : null}
                </label>
                <PreviewControl question={question} />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          tabIndex={-1}
          className="inline-flex rounded-[var(--fb-radius-md)] bg-[var(--fb-sky-500)] px-4 py-2.5 text-sm font-medium text-white opacity-80"
        >
          Submit answers
        </button>
      </div>
    </div>
  );
}

function PreviewControl({
  question,
}: {
  question: GeneratedQuestionnaire["questions"][number];
}) {
  const inputClass =
    "w-full rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] bg-white px-3 py-2 text-sm text-[var(--fb-ink-950)]";

  switch (question.type) {
    case "long_text":
      return <textarea rows={4} className={inputClass} readOnly tabIndex={-1} />;
    case "single_choice":
      return (
        <div className="space-y-2">
          {(question.options ?? ["Option 1", "Option 2"]).map((option) => (
            <label
              key={option}
              className="flex items-center gap-2 rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm text-[var(--fb-ink-700)]"
            >
              <input type="radio" disabled tabIndex={-1} name={question.id} />
              {option}
            </label>
          ))}
        </div>
      );
    case "multiple_choice":
      return (
        <div className="space-y-2">
          {(question.options ?? ["Option 1"]).map((option) => (
            <label
              key={option}
              className="flex items-center gap-2 rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-sm text-[var(--fb-ink-700)]"
            >
              <input type="checkbox" disabled tabIndex={-1} />
              {option}
            </label>
          ))}
        </div>
      );
    case "dropdown":
      return (
        <select className={inputClass} disabled tabIndex={-1} defaultValue="">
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
          {["Yes", "No"].map((label) => (
            <span
              key={label}
              className="rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] px-3 py-2 text-center text-sm font-medium text-[var(--fb-ink-700)]"
            >
              {label}
            </span>
          ))}
        </div>
      );
    case "number":
      return (
        <input type="number" className={inputClass} readOnly tabIndex={-1} />
      );
    case "email":
      return (
        <input type="email" className={inputClass} readOnly tabIndex={-1} />
      );
    case "url":
      return <input type="url" className={inputClass} readOnly tabIndex={-1} />;
    case "date":
      return (
        <input type="date" className={inputClass} readOnly tabIndex={-1} />
      );
    case "rating":
      return (
        <div className="flex gap-2" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--fb-radius-sm)] border border-[var(--fb-ink-200)] text-sm font-medium text-[var(--fb-ink-700)]"
            >
              {n}
            </span>
          ))}
        </div>
      );
    case "short_text":
    default:
      return <input type="text" className={inputClass} readOnly tabIndex={-1} />;
  }
}
