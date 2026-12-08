import {
  generatedQuestionnaireSchema,
  type GeneratedQuestionnaire,
} from "@/lib/ai/questionnaire";
import { hashShareToken } from "@/lib/share/token";
import type { AnswerMap } from "@/lib/share/answers";

export function isE2EMockEnabled() {
  return process.env.FORMBRIEFLY_E2E_MOCK === "1";
}

type MockQuestionnaire = {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  original_prompt: string | null;
  draft_structure: GeneratedQuestionnaire;
  status: "draft" | "published" | "disabled";
  created_at: string;
  updated_at: string;
};

type MockVersion = {
  id: string;
  questionnaire_id: string;
  questions: GeneratedQuestionnaire;
  published_at: string;
};

type MockShareLink = {
  id: string;
  questionnaire_version_id: string;
  token: string;
  token_hash: string;
  is_active: boolean;
  created_at: string;
};

type MockSubmission = {
  id: string;
  questionnaire_version_id: string;
  share_link_id: string;
  answers: AnswerMap;
  retry_key: string;
  submitted_at: string;
};

type MockStore = {
  questionnaires: Map<string, MockQuestionnaire>;
  versions: Map<string, MockVersion>;
  shareLinks: Map<string, MockShareLink>;
  submissions: Map<string, MockSubmission>;
  ownerEmail: string;
};

declare global {
  // eslint-disable-next-line no-var
  var __formBrieflyE2EStore: MockStore | undefined;
}

function emptyStore(): MockStore {
  return {
    questionnaires: new Map(),
    versions: new Map(),
    shareLinks: new Map(),
    submissions: new Map(),
    ownerEmail: "owner@example.com",
  };
}

export function getE2EStore(): MockStore {
  if (!globalThis.__formBrieflyE2EStore) {
    globalThis.__formBrieflyE2EStore = emptyStore();
  }
  return globalThis.__formBrieflyE2EStore;
}

export function resetE2EStore() {
  globalThis.__formBrieflyE2EStore = emptyStore();
}

export function seedE2EDraft(input?: {
  id?: string;
  ownerId?: string;
  title?: string;
  questions?: GeneratedQuestionnaire["questions"];
}) {
  const store = getE2EStore();
  const id = input?.id ?? "11111111-1111-4111-8111-111111111111";
  const now = new Date().toISOString();
  const draft_structure = generatedQuestionnaireSchema.parse({
    title: input?.title ?? "E2E discovery brief",
    description: "Tell us about your project.",
    questions: input?.questions ?? [
      {
        id: "q-name",
        type: "short_text",
        label: "Company name",
        required: true,
      },
      {
        id: "q-goal",
        type: "long_text",
        label: "Primary goal",
        required: true,
      },
    ],
  });

  const row: MockQuestionnaire = {
    id,
    owner_id: input?.ownerId ?? "e2e-owner",
    title: draft_structure.title,
    description: draft_structure.description ?? null,
    original_prompt: "E2E fixture prompt",
    draft_structure,
    status: "draft",
    created_at: now,
    updated_at: now,
  };

  store.questionnaires.set(id, row);
  return row;
}

export function mockPublishQuestionnaire(questionnaireId: string, rawToken: string) {
  const store = getE2EStore();
  const questionnaire = store.questionnaires.get(questionnaireId);
  if (!questionnaire) {
    throw new Error("Questionnaire not found");
  }

  const now = new Date().toISOString();
  const versionId = crypto.randomUUID();
  const linkId = crypto.randomUUID();
  const questions = {
    ...questionnaire.draft_structure,
    title: questionnaire.title,
    description: questionnaire.description ?? undefined,
  };

  store.versions.set(versionId, {
    id: versionId,
    questionnaire_id: questionnaireId,
    questions,
    published_at: now,
  });

  for (const link of store.shareLinks.values()) {
    const version = store.versions.get(link.questionnaire_version_id);
    if (version?.questionnaire_id === questionnaireId) {
      link.is_active = false;
    }
  }

  store.shareLinks.set(linkId, {
    id: linkId,
    questionnaire_version_id: versionId,
    token: rawToken,
    token_hash: hashShareToken(rawToken),
    is_active: true,
    created_at: now,
  });

  questionnaire.status = "published";
  questionnaire.updated_at = now;
  return { versionId, linkId, token: rawToken };
}

export function mockResolveShare(rawToken: string) {
  const store = getE2EStore();
  const hashed = hashShareToken(rawToken);
  const link = [...store.shareLinks.values()].find(
    (row) => row.token_hash === hashed,
  );
  if (!link) return { status: "not_found" as const };

  const version = store.versions.get(link.questionnaire_version_id);
  if (!version) return { status: "not_found" as const };
  const questionnaire = store.questionnaires.get(version.questionnaire_id);
  if (!questionnaire) return { status: "not_found" as const };

  if (!link.is_active || questionnaire.status !== "published") {
    return { status: "unavailable" as const };
  }

  return {
    status: "active" as const,
    share_link_id: link.id,
    questionnaire_version_id: version.id,
    questions: version.questions,
    questionnaire_id: questionnaire.id,
    title: questionnaire.title,
    description: questionnaire.description,
  };
}

export function mockSubmitShare(
  rawToken: string,
  answers: AnswerMap,
  retryKey: string,
) {
  const resolved = mockResolveShare(rawToken);
  if (resolved.status !== "active") {
    throw new Error("Share link unavailable");
  }

  const store = getE2EStore();
  const existing = [...store.submissions.values()].find(
    (row) =>
      row.share_link_id === resolved.share_link_id &&
      row.retry_key === retryKey,
  );
  if (existing) return existing.id;

  const id = crypto.randomUUID();
  store.submissions.set(id, {
    id,
    questionnaire_version_id: resolved.questionnaire_version_id,
    share_link_id: resolved.share_link_id,
    answers,
    retry_key: retryKey,
    submitted_at: new Date().toISOString(),
  });
  return id;
}
