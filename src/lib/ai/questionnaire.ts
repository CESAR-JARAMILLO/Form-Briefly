import { z } from "zod";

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

export const generatedQuestionSchema = z.object({
  id: z.string(),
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

export type GeneratedQuestionnaire = z.infer<
  typeof generatedQuestionnaireSchema
>;

/**
 * Placeholder for AI questionnaire generation.
 * Wire OpenAI + Vercel AI SDK against this schema in a later task.
 */
export function buildGenerationSystemPrompt(): string {
  return [
    "You generate client discovery questionnaires for freelancers and agencies.",
    "Return structured questions with appropriate input types.",
    "Prioritize actionable questions that clarify the client's business and goals.",
  ].join(" ");
}
