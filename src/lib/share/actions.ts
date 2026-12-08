"use server";

import { headers } from "next/headers";
import { z } from "zod";

import {
  generatedQuestionnaireSchema,
  type GeneratedQuestionnaire,
} from "@/lib/ai/questionnaire";
import { sendSubmissionNotification } from "@/lib/email/submission-notification";
import {
  getE2EStore,
  isE2EMockEnabled,
  mockResolveShare,
  mockSubmitShare,
} from "@/lib/e2e/mock-store";
import { validateAnswers } from "@/lib/share/answers";
import { checkSubmitIpRateLimit } from "@/lib/share/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type PublicShareState =
  | {
      status: "active";
      title: string;
      description: string | null;
      questionnaireId: string;
      questions: GeneratedQuestionnaire["questions"];
    }
  | { status: "unavailable" }
  | { status: "not_found" };

export type SubmitPublicFormState = {
  ok?: boolean;
  submissionId?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
};

const submitSchema = z.object({
  token: z.string().min(8).max(200),
  retryKey: z.string().uuid(),
  answers: z.record(z.string(), z.unknown()),
});

export async function resolvePublicShare(
  token: string,
): Promise<PublicShareState> {
  if (!token.trim()) {
    return { status: "not_found" };
  }

  if (isE2EMockEnabled()) {
    const resolved = mockResolveShare(token);
    if (resolved.status !== "active") {
      return { status: resolved.status };
    }
    return {
      status: "active",
      title: resolved.title,
      description: resolved.description,
      questionnaireId: resolved.questionnaire_id,
      questions: resolved.questions.questions,
    };
  }

  const supabase = await createClient();

  const { data: active, error } = await supabase.rpc(
    "resolve_active_share_link",
    { raw_token: token },
  );

  if (error) {
    return { status: "not_found" };
  }

  const row = Array.isArray(active) ? active[0] : active;
  if (row) {
    const parsed = generatedQuestionnaireSchema.safeParse(row.questions);
    if (!parsed.success) {
      return { status: "unavailable" };
    }
    return {
      status: "active",
      title: row.title,
      description: row.description,
      questionnaireId: row.questionnaire_id,
      questions: parsed.data.questions,
    };
  }

  const { data: inspect } = await supabase.rpc("inspect_share_link", {
    raw_token: token,
  });

  if (inspect === "unavailable") {
    return { status: "unavailable" };
  }

  return { status: "not_found" };
}

export async function submitPublicForm(input: {
  token: string;
  retryKey: string;
  answers: Record<string, unknown>;
}): Promise<SubmitPublicFormState> {
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "We couldn’t send your answers. Try again." };
  }

  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown";

  const ipLimit = checkSubmitIpRateLimit(ip);
  if (!ipLimit.allowed) {
    return {
      error: "Too many submissions from this network. Try again later.",
    };
  }

  const resolved = await resolvePublicShare(parsed.data.token);
  if (resolved.status !== "active") {
    return {
      error:
        resolved.status === "unavailable"
          ? "This questionnaire isn’t available."
          : "This link is invalid or expired.",
    };
  }

  const questionnaire = {
    title: resolved.title,
    description: resolved.description ?? undefined,
    questions: resolved.questions,
  };

  const validation = validateAnswers(questionnaire, parsed.data.answers);
  if (!validation.ok) {
    const fieldErrors: Record<string, string> = {};
    for (const error of validation.errors) {
      fieldErrors[error.questionId] = error.message;
    }
    return {
      error: "Fix the highlighted answers and try again.",
      fieldErrors,
    };
  }

  let submissionId: string;

  try {
    if (isE2EMockEnabled()) {
      submissionId = mockSubmitShare(
        parsed.data.token,
        validation.answers,
        parsed.data.retryKey,
      );
    } else {
      const supabase = await createClient();
      const { data, error } = await supabase.rpc("submit_via_share_token", {
        raw_token: parsed.data.token,
        answers: validation.answers,
        retry_key: parsed.data.retryKey,
      });

      if (error || !data) {
        return {
          error:
            "We couldn’t send your answers. Check your connection and try again.",
        };
      }

      submissionId = String(data);
    }
  } catch {
    return {
      error:
        "We couldn’t send your answers. Check your connection and try again.",
    };
  }

  // Email / notification must never block a successful save.
  void notifyOwnerAfterSubmit({
    submissionId,
    questionnaireId: resolved.questionnaireId,
    questionnaireTitle: resolved.title,
  });

  return { ok: true, submissionId };
}

async function notifyOwnerAfterSubmit(input: {
  submissionId: string;
  questionnaireId: string;
  questionnaireTitle: string;
}) {
  try {
    if (isE2EMockEnabled()) {
      const store = getE2EStore();
      const submission = store.submissions.get(input.submissionId);
      if (!submission) return;
      // Mock path: skip Resend; treat as sent for dashboard inspection.
      return;
    }

    const admin = createAdminClient();
    const { data: questionnaire } = await admin
      .from("questionnaires")
      .select("owner_id, title")
      .eq("id", input.questionnaireId)
      .maybeSingle();

    if (!questionnaire) return;

    const { data: profile } = await admin
      .from("profiles")
      .select("email")
      .eq("id", questionnaire.owner_id)
      .maybeSingle();

    const recipient = profile?.email;
    if (!recipient) return;

    const { data: submission } = await admin
      .from("submissions")
      .select("submitted_at")
      .eq("id", input.submissionId)
      .maybeSingle();

    const submittedAt = submission?.submitted_at ?? new Date().toISOString();

    const { data: notification } = await admin
      .from("notifications")
      .insert({
        submission_id: input.submissionId,
        recipient,
        delivery_status: "pending",
      })
      .select("id")
      .single();

    const result = await sendSubmissionNotification({
      recipient,
      questionnaireTitle: questionnaire.title || input.questionnaireTitle,
      questionnaireId: input.questionnaireId,
      submissionId: input.submissionId,
      submittedAt,
    });

    if (notification?.id) {
      await admin
        .from("notifications")
        .update({
          delivery_status: result.ok ? "sent" : "failed",
        })
        .eq("id", notification.id);
    }
  } catch {
    // Swallow — submission already persisted.
  }
}
