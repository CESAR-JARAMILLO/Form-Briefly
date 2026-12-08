import {
  generatedQuestionnaireSchema,
  normalizeGeneratedQuestionnaire,
  type GeneratedQuestionnaire,
} from "@/lib/ai/questionnaire";
import {
  questionnaireListItemSchema,
  questionnaireStatusSchema,
} from "@/lib/db/schema";
import { publicEnv } from "@/lib/env";
import { getE2EStore, isE2EMockEnabled } from "@/lib/e2e/mock-store";
import type { AnswerMap } from "@/lib/share/answers";
import { buildShareUrl } from "@/lib/share/token";
import { createClient } from "@/lib/supabase/server";

export async function listQuestionnairesForUser(userId: string) {
  if (isE2EMockEnabled()) {
    return [...getE2EStore().questionnaires.values()]
      .filter((row) => row.owner_id === userId)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map((row) =>
        questionnaireListItemSchema.parse({
          id: row.id,
          title: row.title,
          status: row.status,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }),
      );
  }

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
  if (isE2EMockEnabled()) {
    const row = getE2EStore().questionnaires.get(id);
    if (!row || row.owner_id !== userId) return null;
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      original_prompt: row.original_prompt,
      status: row.status,
      draft_structure: row.draft_structure,
      updated_at: row.updated_at,
    };
  }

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

export type ActiveShareInfo = {
  shareUrl: string;
  token: string;
  versionId: string;
  publishedAt: string;
  isActive: boolean;
};

export async function getActiveShareForQuestionnaire(
  userId: string,
  questionnaireId: string,
): Promise<ActiveShareInfo | null> {
  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const questionnaire = store.questionnaires.get(questionnaireId);
    if (!questionnaire || questionnaire.owner_id !== userId) return null;

    const links = [...store.shareLinks.values()]
      .map((link) => ({
        link,
        version: store.versions.get(link.questionnaire_version_id),
      }))
      .filter((entry) => entry.version?.questionnaire_id === questionnaireId)
      .sort((a, b) =>
        (b.link.created_at ?? "").localeCompare(a.link.created_at ?? ""),
      );

    const active = links.find((entry) => entry.link.is_active) ?? links[0];
    if (!active?.version || !active.link.token) return null;

    return {
      shareUrl: buildShareUrl(
        publicEnv.NEXT_PUBLIC_APP_URL,
        active.link.token,
      ),
      token: active.link.token,
      versionId: active.version.id,
      publishedAt: active.version.published_at,
      isActive: active.link.is_active && questionnaire.status === "published",
    };
  }

  const supabase = await createClient();
  const { data: questionnaire } = await supabase
    .from("questionnaires")
    .select("id, status")
    .eq("id", questionnaireId)
    .eq("owner_id", userId)
    .maybeSingle();

  if (!questionnaire) return null;

  const { data: versions } = await supabase
    .from("questionnaire_versions")
    .select("id, published_at")
    .eq("questionnaire_id", questionnaireId)
    .order("published_at", { ascending: false });

  if (!versions?.length) return null;

  const versionIds = versions.map((row) => row.id);
  const { data: links } = await supabase
    .from("share_links")
    .select("id, token, is_active, questionnaire_version_id, created_at")
    .in("questionnaire_version_id", versionIds)
    .order("created_at", { ascending: false });

  const link =
    links?.find((row) => row.is_active) ??
    links?.find((row) => row.token) ??
    null;

  if (!link?.token) return null;

  const version =
    versions.find((row) => row.id === link.questionnaire_version_id) ??
    versions[0];

  return {
    shareUrl: buildShareUrl(publicEnv.NEXT_PUBLIC_APP_URL, link.token),
    token: link.token,
    versionId: version.id,
    publishedAt: version.published_at,
    isActive: link.is_active && questionnaire.status === "published",
  };
}

export type SubmissionListItem = {
  id: string;
  submitted_at: string;
  version_id: string;
  preview: string | null;
};

export async function listSubmissionsForQuestionnaire(
  userId: string,
  questionnaireId: string,
): Promise<SubmissionListItem[]> {
  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const questionnaire = store.questionnaires.get(questionnaireId);
    if (!questionnaire || questionnaire.owner_id !== userId) return [];

    const versionIds = new Set(
      [...store.versions.values()]
        .filter((v) => v.questionnaire_id === questionnaireId)
        .map((v) => v.id),
    );

    return [...store.submissions.values()]
      .filter((row) => versionIds.has(row.questionnaire_version_id))
      .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
      .map((row) => {
        const first = Object.values(row.answers)[0];
        const preview =
          typeof first === "string"
            ? first
            : Array.isArray(first)
              ? first.join(", ")
              : first == null
                ? null
                : String(first);
        return {
          id: row.id,
          submitted_at: row.submitted_at,
          version_id: row.questionnaire_version_id,
          preview: preview ? preview.slice(0, 120) : null,
        };
      });
  }

  const supabase = await createClient();
  const { data: owned } = await supabase
    .from("questionnaires")
    .select("id")
    .eq("id", questionnaireId)
    .eq("owner_id", userId)
    .maybeSingle();

  if (!owned) return [];

  const { data: versions } = await supabase
    .from("questionnaire_versions")
    .select("id")
    .eq("questionnaire_id", questionnaireId);

  const versionIds = (versions ?? []).map((row) => row.id);
  if (versionIds.length === 0) return [];

  const { data, error } = await supabase
    .from("submissions")
    .select("id, submitted_at, questionnaire_version_id, answers")
    .in("questionnaire_version_id", versionIds)
    .order("submitted_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => {
    const answers = (row.answers ?? {}) as Record<string, unknown>;
    const first = Object.values(answers)[0];
    const preview =
      typeof first === "string"
        ? first
        : Array.isArray(first)
          ? first.map(String).join(", ")
          : first == null
            ? null
            : String(first);

    return {
      id: row.id,
      submitted_at: row.submitted_at,
      version_id: row.questionnaire_version_id,
      preview: preview ? preview.slice(0, 120) : null,
    };
  });
}

export type SubmissionDetail = {
  id: string;
  submitted_at: string;
  answers: AnswerMap;
  version: {
    id: string;
    published_at: string;
    questions: GeneratedQuestionnaire;
  };
  questionnaire: {
    id: string;
    title: string;
    status: "draft" | "published" | "disabled";
  };
};

export async function getSubmissionForUser(
  userId: string,
  questionnaireId: string,
  submissionId: string,
): Promise<SubmissionDetail | null> {
  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const questionnaire = store.questionnaires.get(questionnaireId);
    const submission = store.submissions.get(submissionId);
    if (!questionnaire || questionnaire.owner_id !== userId || !submission) {
      return null;
    }
    const version = store.versions.get(submission.questionnaire_version_id);
    if (!version || version.questionnaire_id !== questionnaireId) return null;

    return {
      id: submission.id,
      submitted_at: submission.submitted_at,
      answers: submission.answers,
      version: {
        id: version.id,
        published_at: version.published_at,
        questions: version.questions,
      },
      questionnaire: {
        id: questionnaire.id,
        title: questionnaire.title,
        status: questionnaire.status,
      },
    };
  }

  const supabase = await createClient();
  const { data: questionnaire } = await supabase
    .from("questionnaires")
    .select("id, title, status")
    .eq("id", questionnaireId)
    .eq("owner_id", userId)
    .maybeSingle();

  if (!questionnaire) return null;

  const { data: submission } = await supabase
    .from("submissions")
    .select("id, submitted_at, answers, questionnaire_version_id")
    .eq("id", submissionId)
    .maybeSingle();

  if (!submission) return null;

  const { data: version } = await supabase
    .from("questionnaire_versions")
    .select("id, published_at, questions, questionnaire_id")
    .eq("id", submission.questionnaire_version_id)
    .maybeSingle();

  if (!version || version.questionnaire_id !== questionnaireId) {
    return null;
  }

  const parsed = generatedQuestionnaireSchema.safeParse(version.questions);
  if (!parsed.success) return null;

  return {
    id: submission.id,
    submitted_at: submission.submitted_at,
    answers: (submission.answers ?? {}) as AnswerMap,
    version: {
      id: version.id,
      published_at: version.published_at,
      questions: parsed.data,
    },
    questionnaire: {
      id: questionnaire.id,
      title: questionnaire.title,
      status: questionnaireStatusSchema.parse(questionnaire.status),
    },
  };
}

export async function countSubmissionsByQuestionnaire(
  userId: string,
  questionnaireIds: string[],
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const id of questionnaireIds) {
    counts[id] = 0;
  }
  if (questionnaireIds.length === 0) return counts;

  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    for (const id of questionnaireIds) {
      const questionnaire = store.questionnaires.get(id);
      if (!questionnaire || questionnaire.owner_id !== userId) continue;
      const versionIds = new Set(
        [...store.versions.values()]
          .filter((v) => v.questionnaire_id === id)
          .map((v) => v.id),
      );
      counts[id] = [...store.submissions.values()].filter((s) =>
        versionIds.has(s.questionnaire_version_id),
      ).length;
    }
    return counts;
  }

  const supabase = await createClient();
  const { data: versions } = await supabase
    .from("questionnaire_versions")
    .select("id, questionnaire_id")
    .in("questionnaire_id", questionnaireIds);

  if (!versions?.length) return counts;

  const versionToQuestionnaire = new Map(
    versions.map((row) => [row.id, row.questionnaire_id]),
  );
  const versionIds = versions.map((row) => row.id);

  const { data: submissions } = await supabase
    .from("submissions")
    .select("questionnaire_version_id")
    .in("questionnaire_version_id", versionIds);

  for (const row of submissions ?? []) {
    const qid = versionToQuestionnaire.get(row.questionnaire_version_id);
    if (qid) counts[qid] = (counts[qid] ?? 0) + 1;
  }

  return counts;
}
