import { questionnaireListItemSchema } from "@/lib/db/schema";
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
