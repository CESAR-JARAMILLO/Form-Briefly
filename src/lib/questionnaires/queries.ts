import {
  generatedQuestionnaireSchema,
  normalizeGeneratedQuestionnaire,
  type GeneratedQuestionnaire,
} from "@/lib/ai/questionnaire";
import {
  questionnaireListItemSchema,
  questionnaireStatusSchema,
} from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";

export async function listQuestionnairesForUser(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questionnaires")
    .select("id, title, status, created_at, updated_at")
    .eq("owner_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => questionnaireListItemSchema.parse(row));
}

export type QuestionnaireDetail = {
  id: string;
  title: string;
  description: string | null;
  original_prompt: string | null;
  status: "draft" | "published" | "disabled";
  draft_structure: GeneratedQuestionnaire;
  updated_at: string;
};

export async function getQuestionnaireForUser(
  userId: string,
  id: string,
): Promise<QuestionnaireDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questionnaires")
    .select(
      "id, title, description, original_prompt, draft_structure, status, updated_at",
    )
    .eq("id", id)
    .eq("owner_id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const status = questionnaireStatusSchema.parse(data.status);
  const parsedStructure = generatedQuestionnaireSchema.safeParse(
    data.draft_structure,
  );
  const draft_structure = parsedStructure.success
    ? parsedStructure.data
    : normalizeGeneratedQuestionnaire(data.draft_structure).questionnaire;

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    original_prompt: data.original_prompt,
    status,
    draft_structure: {
      ...draft_structure,
      title: data.title || draft_structure.title,
      description: data.description ?? draft_structure.description,
    },
    updated_at: data.updated_at,
  };
}
