import { z } from "zod";

import { generatedQuestionnaireSchema } from "@/lib/ai/questionnaire";

export const questionnaireStatusSchema = z.enum([
  "draft",
  "published",
  "disabled",
]);

export type QuestionnaireStatus = z.infer<typeof questionnaireStatusSchema>;

export const generationStatusSchema = z.enum([
  "pending",
  "succeeded",
  "failed",
]);

export const notificationDeliveryStatusSchema = z.enum([
  "pending",
  "sent",
  "failed",
]);

export const profileSchema = z.object({
  id: z.uuid(),
  name: z.string().nullable(),
  email: z.email(),
  created_at: z.string(),
});

export const questionnaireSchema = z.object({
  id: z.uuid(),
  owner_id: z.uuid(),
  title: z.string().min(1),
  description: z.string().nullable(),
  original_prompt: z.string().nullable(),
  draft_structure: generatedQuestionnaireSchema.or(
    z.object({
      title: z.string(),
      description: z.string().optional(),
      questions: z.array(z.unknown()),
    }),
  ),
  status: questionnaireStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const questionnaireListItemSchema = questionnaireSchema.pick({
  id: true,
  title: true,
  status: true,
  updated_at: true,
  created_at: true,
});

export type QuestionnaireListItem = z.infer<typeof questionnaireListItemSchema>;

export const questionnaireVersionSchema = z.object({
  id: z.uuid(),
  questionnaire_id: z.uuid(),
  questions: generatedQuestionnaireSchema,
  published_at: z.string(),
});

export const shareLinkSchema = z.object({
  id: z.uuid(),
  questionnaire_version_id: z.uuid(),
  token: z.string().min(1).nullable().optional(),
  token_hash: z.string().min(1),
  is_active: z.boolean(),
  created_at: z.string(),
});

export const submissionSchema = z.object({
  id: z.uuid(),
  questionnaire_version_id: z.uuid(),
  share_link_id: z.uuid(),
  answers: z.record(z.string(), z.unknown()),
  retry_key: z.string().min(1),
  submitted_at: z.string(),
});

export const aiGenerationSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  questionnaire_id: z.uuid().nullable(),
  status: generationStatusSchema,
  created_at: z.string(),
});

export const notificationSchema = z.object({
  id: z.uuid(),
  submission_id: z.uuid(),
  recipient: z.string().min(1),
  delivery_status: notificationDeliveryStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const createQuestionnaireInputSchema = z.object({
  title: z.string().trim().min(1).max(200).default("Untitled questionnaire"),
  description: z.string().trim().max(2000).optional(),
});

export type CreateQuestionnaireInput = z.infer<
  typeof createQuestionnaireInputSchema
>;
