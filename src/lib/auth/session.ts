import { redirect } from "next/navigation";

import { isE2EMockEnabled } from "@/lib/e2e/mock-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type SessionUser = {
  id: string;
  email?: string | null;
};

const E2E_OWNER: SessionUser = {
  id: "e2e-owner",
  email: "owner@example.com",
};

export async function getSessionUser(): Promise<SessionUser | null> {
  if (isE2EMockEnabled()) {
    return E2E_OWNER;
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser(redirectTo = "/login") {
  const user = await getSessionUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}
