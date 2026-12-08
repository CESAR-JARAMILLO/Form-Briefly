import { NextResponse } from "next/server";

import {
  getE2EStore,
  isE2EMockEnabled,
  mockPublishQuestionnaire,
  mockSubmitShare,
  resetE2EStore,
  seedE2EDraft,
} from "@/lib/e2e/mock-store";
import { publicEnv } from "@/lib/env";
import { validateAnswers } from "@/lib/share/answers";
import { buildShareUrl, generateShareToken } from "@/lib/share/token";

/**
 * Browser-free publish → submit → collect check for hosts without Playwright browsers.
 * Only available when FORMBRIEFLY_E2E_MOCK=1.
 */
export async function POST() {
  if (!isE2EMockEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  resetE2EStore();
  const draft = seedE2EDraft();
  const token = generateShareToken();
  mockPublishQuestionnaire(draft.id, token);

  const version = [...getE2EStore().versions.values()].find(
    (row) => row.questionnaire_id === draft.id,
  );
  if (!version) {
    return NextResponse.json({ error: "Missing version" }, { status: 500 });
  }

  const validated = validateAnswers(version.questions, {
    "q-name": "Acme Studio",
    "q-goal": "More qualified leads",
  });
  if (!validated.ok) {
    return NextResponse.json({ error: validated.errors }, { status: 400 });
  }

  const retryKey = "11111111-1111-4111-8111-111111111111";
  const submissionId = mockSubmitShare(token, validated.answers, retryKey);
  const again = mockSubmitShare(token, validated.answers, retryKey);

  const submission = getE2EStore().submissions.get(submissionId);

  return NextResponse.json({
    questionnaireId: draft.id,
    shareUrl: buildShareUrl(publicEnv.NEXT_PUBLIC_APP_URL, token),
    submissionId,
    idempotent: submissionId === again,
    answers: submission?.answers ?? null,
  });
}
