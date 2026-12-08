"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { createQuestionnaireInputSchema } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";

export type CreateQuestionnaireState = {
  error?: string;
};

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
