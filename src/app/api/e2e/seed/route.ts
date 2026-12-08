import { NextResponse } from "next/server";

import {
  isE2EMockEnabled,
  resetE2EStore,
  seedE2EDraft,
} from "@/lib/e2e/mock-store";

/** Test-only fixture seeder. Disabled unless FORMBRIEFLY_E2E_MOCK=1. */
export async function POST() {
  if (!isE2EMockEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  resetE2EStore();
  const draft = seedE2EDraft();
  return NextResponse.json({
    questionnaireId: draft.id,
    title: draft.title,
  });
}
