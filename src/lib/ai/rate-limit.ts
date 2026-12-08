import type { SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_HOURLY_LIMIT = 20;

export function getGenerationHourlyLimit(): number {
  const raw = process.env.AI_GENERATION_HOURLY_LIMIT;
  const parsed = raw ? Number.parseInt(raw, 10) : DEFAULT_HOURLY_LIMIT;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_HOURLY_LIMIT;
}

/**
 * Simple abuse guard: count AI generation rows for this user in the last hour.
 * Relies on authenticated RLS (users only see/insert their own rows).
 */
export async function checkGenerationRateLimit(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ allowed: boolean; limit: number; used: number }> {
  const limit = getGenerationHourlyLimit();
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("ai_generations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);

  if (error) {
    // Fail closed on rate-limit query errors so we don't skip the guard.
    return { allowed: false, limit, used: limit };
  }

  const used = count ?? 0;
  return { allowed: used < limit, limit, used };
}
