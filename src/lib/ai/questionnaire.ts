import { createOpenAI } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { z } from "zod";

import { getServerSecrets } from "@/lib/env";

/** Supported interactive input types from the MVP spec. */
export const questionTypeSchema = z.enum([
  "short_text",
  "long_text",
  "single_choice",
  "multiple_choice",
  "dropdown",
  "yes_no",
  "number",
  "email",
  "url",
  "date",
  "rating",
  "section",
]);

export type QuestionType = z.infer<typeof questionTypeSchema>;

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  short_text: "Short text",
  long_text: "Long text",
  single_choice: "Single choice",
  multiple_choice: "Multiple choice",
  dropdown: "Dropdown",
  yes_no: "Yes / no",
  number: "Number",
  email: "Email",
  url: "URL",
  date: "Date",
  rating: "Rating (1–5)",
  section: "Section heading",
};

export const OPTION_TYPES = new Set<QuestionType>([
  "single_choice",
  "multiple_choice",
  "dropdown",
]);

export const generatedQuestionSchema = z.object({
  id: z.string().min(1),
  type: questionTypeSchema,
  label: z.string().min(1),
  description: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
});

export const generatedQuestionnaireSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  questions: z.array(generatedQuestionSchema).min(1),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;
export type GeneratedQuestionnaire = z.infer<
  typeof generatedQuestionnaireSchema
>;

/**
 * Schema for model structured output. OpenAI strict JSON schema dislikes
 * optional/default fields, so use nullable counterparts and normalize after.
 */
export const aiGeneratedQuestionSchema = z.object({
  id: z.string(),
  type: questionTypeSchema,
  label: z.string(),
  description: z.string().nullable(),
  required: z.boolean(),
  options: z.array(z.string()).nullable(),
});

export const aiGeneratedQuestionnaireSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  questions: z.array(aiGeneratedQuestionSchema).min(1),
});

export type DraftIssue = {
  questionId: string;
  message: string;
};

export type NormalizeResult = {
  questionnaire: GeneratedQuestionnaire;
  issues: DraftIssue[];
  corrected: boolean;
};

function newQuestionId(): string {
  return crypto.randomUUID();
}

function coerceType(value: unknown): QuestionType {
  const parsed = questionTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : "short_text";
}

function defaultOptionsFor(type: QuestionType): string[] | undefined {
  if (OPTION_TYPES.has(type)) {
    return ["Option 1", "Option 2"];
  }
  return undefined;
}

/**
 * Validate / lightly correct raw AI (or editor) JSON into a draft structure.
 * Corrections include missing ids, unknown types, and empty option lists.
 */
export function normalizeGeneratedQuestionnaire(
  input: unknown,
): NormalizeResult {
  const issues: DraftIssue[] = [];
  let corrected = false;

  const root =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : {};

  let title =
    typeof root.title === "string" ? root.title.trim() : "Untitled questionnaire";
  if (!title) {
    title = "Untitled questionnaire";
    corrected = true;
  }

  const description =
    typeof root.description === "string" && root.description.trim()
      ? root.description.trim()
      : undefined;

  const rawQuestions = Array.isArray(root.questions) ? root.questions : [];
  const questions: GeneratedQuestion[] = [];

  for (const raw of rawQuestions) {
    if (!raw || typeof raw !== "object") {
      corrected = true;
      continue;
    }

    const item = raw as Record<string, unknown>;
    let id = typeof item.id === "string" && item.id.trim() ? item.id.trim() : "";
    if (!id) {
      id = newQuestionId();
      corrected = true;
    }

    const originalType = item.type;
    const type = coerceType(originalType);
    if (originalType !== type) {
      corrected = true;
      issues.push({
        questionId: id,
        message: "Input type was adjusted to a supported field.",
      });
    }

    let label =
      typeof item.label === "string" ? item.label.trim() : "";
    if (!label) {
      label = type === "section" ? "Untitled section" : "Untitled question";
      corrected = true;
      issues.push({
        questionId: id,
        message: "Add a label before publishing.",
      });
    }

    const descriptionText =
      typeof item.description === "string" && item.description.trim()
        ? item.description.trim()
        : undefined;

    let required = Boolean(item.required);
    if (type === "section") {
      required = false;
    }

    let options: string[] | undefined;
    if (OPTION_TYPES.has(type)) {
      const rawOptions = Array.isArray(item.options)
        ? item.options
            .filter((o): o is string => typeof o === "string")
            .map((o) => o.trim())
            .filter(Boolean)
        : [];
      if (rawOptions.length === 0) {
        options = defaultOptionsFor(type);
        corrected = true;
        issues.push({
          questionId: id,
          message: "Add answer options before publishing.",
        });
      } else {
        options = rawOptions;
        const minOptions = type === "multiple_choice" ? 1 : 2;
        if (rawOptions.length < minOptions) {
          issues.push({
            questionId: id,
            message:
              type === "multiple_choice"
                ? "Add at least one option."
                : "Add at least two options.",
          });
        }
      }
    } else if (Array.isArray(item.options) && item.options.length > 0) {
      // Keep options in draft when switching away from choice types.
      options = item.options
        .filter((o): o is string => typeof o === "string")
        .map((o) => o.trim())
        .filter(Boolean);
    }

    questions.push({
      id,
      type,
      label,
      description: descriptionText,
      required,
      options,
    });
  }

  if (questions.length === 0) {
    corrected = true;
    const id = newQuestionId();
    questions.push({
      id,
      type: "short_text",
      label: "What should we know about your business?",
      required: true,
    });
    issues.push({
      questionId: id,
      message: "No usable questions were generated — review this draft.",
    });
  }

  const questionnaire = generatedQuestionnaireSchema.parse({
    title,
    description,
    questions,
  });

  return { questionnaire, issues, corrected };
}

/** Issues that should block publish (checked in editor UX). */
export function getDraftIssues(
  questionnaire: GeneratedQuestionnaire,
): DraftIssue[] {
  const issues: DraftIssue[] = [];

  for (const question of questionnaire.questions) {
    if (!question.label.trim()) {
      issues.push({
        questionId: question.id,
        message: "Add a label before publishing.",
      });
    }

    if (OPTION_TYPES.has(question.type)) {
      const options = (question.options ?? []).filter((o) => o.trim());
      const minOptions = question.type === "multiple_choice" ? 1 : 2;
      if (options.length < minOptions) {
        issues.push({
          questionId: question.id,
          message:
            question.type === "multiple_choice"
              ? "Add at least one option."
              : "Add at least two options.",
        });
      }
    }
  }

  return issues;
}

export function createEmptyQuestion(
  type: QuestionType = "short_text",
): GeneratedQuestion {
  return {
    id: newQuestionId(),
    type,
    label: type === "section" ? "New section" : "New question",
    required: type !== "section",
    options: defaultOptionsFor(type),
  };
}

export function buildGenerationSystemPrompt(): string {
  return [
    "You generate client discovery questionnaires for freelancers and agencies.",
    "Return structured questions with appropriate input types from the allowed enum only.",
    "Prioritize actionable questions that clarify the client's business, goals, audience, constraints, and success criteria.",
    "Organize related questions under section headings when helpful.",
    "Use yes_no for binary questions, rating for satisfaction/likelihood scales (1–5), and choice types when a short option list fits.",
    "Prefer dropdown when there are five or more mutually exclusive options; otherwise prefer single_choice.",
    "Mark only essential questions as required.",
    "Every question needs a clear label. Provide short descriptions only when they add context.",
    "For choice questions, include concrete options. For yes_no and rating, leave options null.",
    "Do not invent executable code, HTML, or markdown — only structured questionnaire fields.",
  ].join(" ");
}

export type GenerationErrorCode =
  | "missing_prompt"
  | "missing_api_key"
  | "rate_limited"
  | "invalid_output"
  | "unavailable";

export class QuestionnaireGenerationError extends Error {
  code: GenerationErrorCode;

  constructor(code: GenerationErrorCode, message: string) {
    super(message);
    this.name = "QuestionnaireGenerationError";
    this.code = code;
  }
}

export async function generateQuestionnaireFromPrompt(
  prompt: string,
): Promise<NormalizeResult> {
  const trimmed = prompt.trim();
  if (!trimmed) {
    throw new QuestionnaireGenerationError(
      "missing_prompt",
      "Describe your client and what you need.",
    );
  }

  const secrets = getServerSecrets();
  if (!secrets.OPENAI_API_KEY) {
    throw new QuestionnaireGenerationError(
      "missing_api_key",
      "AI generation is temporarily unavailable.",
    );
  }

  const openai = createOpenAI({ apiKey: secrets.OPENAI_API_KEY });

  try {
    const result = await generateText({
      model: openai("gpt-4o-mini"),
      system: buildGenerationSystemPrompt(),
      prompt: [
        "Create a client questionnaire from this brief:",
        trimmed,
        "",
        "Return a title, optional description, and a focused set of questions (typically 6–14 including sections).",
      ].join("\n"),
      output: Output.object({
        schema: aiGeneratedQuestionnaireSchema,
      }),
    });

    if (!result.output) {
      throw new QuestionnaireGenerationError(
        "invalid_output",
        "We couldn’t build a valid questionnaire from that prompt.",
      );
    }

    const normalized = normalizeGeneratedQuestionnaire(result.output);
    const answerable = normalized.questionnaire.questions.filter(
      (q) => q.type !== "section",
    );
    if (answerable.length === 0) {
      throw new QuestionnaireGenerationError(
        "invalid_output",
        "We couldn’t build a valid questionnaire from that prompt.",
      );
    }

    return normalized;
  } catch (error) {
    if (error instanceof QuestionnaireGenerationError) {
      throw error;
    }

    throw new QuestionnaireGenerationError(
      "unavailable",
      "AI generation is temporarily unavailable.",
    );
  }
}
