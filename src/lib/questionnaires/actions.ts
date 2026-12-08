"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  generateQuestionnaireFromPrompt,
  generatedQuestionnaireSchema,
  QuestionnaireGenerationError,
} from "@/lib/ai/questionnaire";
import { checkGenerationRateLimit } from "@/lib/ai/rate-limit";
import { requireUser } from "@/lib/auth/session";
import { createQuestionnaireInputSchema } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";

export type CreateQuestionnaireState = {
  error?: string;
};

export type GenerateQuestionnaireState = {
  error?: string;
  code?: string;
};

export type SaveDraftState = {
  error?: string;
  ok?: boolean;
};

const saveDraftSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  draft_structure: generatedQuestionnaireSchema,
});

export async function createQuestionnaire(
  _prev: CreateQuestionnaireState,
  formData: FormData,
): Promise<CreateQuestionnaireState> {
  const user = await requireUser();

  const parsed = createQuestionnaireInputSchema.safeParse({
    title: formData.get("title") || undefined,
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { error: "Enter a valid questionnaire title." };
  }

  const supabase = await createClient();
  const title = parsed.data.title;
  const description = parsed.data.description ?? null;

  const { data, error } = await supabase
    .from("questionnaires")
    .insert({
      owner_id: user.id,
      title,
      description,
      draft_structure: {
        title,
        description: description ?? undefined,
        questions: [],
      },
      status: "draft",
    })
    .select("id")
    .single();

  if (error) {
    return {
      error:
        "Could not create the questionnaire. Check your connection and try again.",
    };
  }

  redirect(`/dashboard/questionnaires/${data.id}`);
}

export async function generateQuestionnaire(
  _prev: GenerateQuestionnaireState,
  formData: FormData,
): Promise<GenerateQuestionnaireState> {
  const user = await requireUser();
  const prompt = String(formData.get("prompt") ?? "");

  if (!prompt.trim()) {
    return {
      error: "Describe your client and what you need.",
      code: "missing_prompt",
    };
  }

  const supabase = await createClient();
  const rate = await checkGenerationRateLimit(supabase, user.id);
  if (!rate.allowed) {
    return {
      error: "You’ve hit the generation limit. Try again later.",
      code: "rate_limited",
    };
  }

  const { data: generation, error: generationInsertError } = await supabase
    .from("ai_generations")
    .insert({
      user_id: user.id,
      status: "pending",
    })
    .select("id")
    .single();

  if (generationInsertError || !generation) {
    return {
      error: "AI generation is temporarily unavailable.",
      code: "unavailable",
    };
  }

  let questionnaire;
  try {
    ({ questionnaire } = await generateQuestionnaireFromPrompt(prompt));
  } catch (error) {
    await supabase
      .from("ai_generations")
      .update({ status: "failed" })
      .eq("id", generation.id);

    if (error instanceof QuestionnaireGenerationError) {
      return { error: error.message, code: error.code };
    }

    return {
      error: "AI generation is temporarily unavailable.",
      code: "unavailable",
    };
  }

  const { data, error } = await supabase
    .from("questionnaires")
    .insert({
      owner_id: user.id,
      title: questionnaire.title,
      description: questionnaire.description ?? null,
      original_prompt: prompt.trim(),
      draft_structure: questionnaire,
      status: "draft",
    })
    .select("id")
    .single();

  if (error || !data) {
    await supabase
      .from("ai_generations")
      .update({ status: "failed" })
      .eq("id", generation.id);
    return {
      error:
        "Could not save the questionnaire. Check your connection and try again.",
      code: "unavailable",
    };
  }

  await supabase
    .from("ai_generations")
    .update({
      status: "succeeded",
      questionnaire_id: data.id,
    })
    .eq("id", generation.id);

  revalidatePath("/dashboard");
  redirect(`/dashboard/questionnaires/${data.id}`);
}

export async function saveQuestionnaireDraft(
  input: z.infer<typeof saveDraftSchema>,
): Promise<SaveDraftState> {
  const user = await requireUser();
  const parsed = saveDraftSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: "Fix highlighted questions before saving.",
    };
  }

  const supabase = await createClient();
  const { id, title, description, draft_structure } = parsed.data;

  const { error } = await supabase
    .from("questionnaires")
    .update({
      title,
      description: description ?? null,
      draft_structure: {
        ...draft_structure,
        title,
        description: description || undefined,
      },
    })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "Couldn’t save changes. Try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/questionnaires/${id}`);
  return { ok: true };
}
