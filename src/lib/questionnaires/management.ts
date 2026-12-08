"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  generatedQuestionnaireSchema,
  getDraftIssues,
} from "@/lib/ai/questionnaire";
import { requireUser } from "@/lib/auth/session";
import { publicEnv } from "@/lib/env";
import {
  getE2EStore,
  isE2EMockEnabled,
  mockPublishQuestionnaire,
} from "@/lib/e2e/mock-store";
import { buildShareUrl, generateShareToken, hashShareToken } from "@/lib/share/token";
import { createClient } from "@/lib/supabase/server";
import { getQuestionnaireForUser } from "@/lib/questionnaires/queries";

export type PublishState = {
  error?: string;
  shareUrl?: string;
  token?: string;
};

export type ToggleShareState = {
  error?: string;
  status?: "published" | "disabled";
};

export type ManageQuestionnaireState = {
  error?: string;
  ok?: boolean;
};

const idSchema = z.uuid();

export async function publishQuestionnaire(
  questionnaireId: string,
): Promise<PublishState> {
  const user = await requireUser();
  const idParse = idSchema.safeParse(questionnaireId);
  if (!idParse.success) {
    return { error: "Invalid questionnaire." };
  }

  const questionnaire = await getQuestionnaireForUser(user.id, idParse.data);
  if (!questionnaire) {
    return { error: "Questionnaire not found." };
  }

  const issues = getDraftIssues(questionnaire.draft_structure);
  if (issues.length > 0) {
    return { error: "Fix highlighted questions before publishing." };
  }

  const parsedStructure = generatedQuestionnaireSchema.safeParse({
    ...questionnaire.draft_structure,
    title: questionnaire.title,
    description: questionnaire.description ?? undefined,
  });

  if (!parsedStructure.success) {
    return { error: "Fix highlighted questions before publishing." };
  }

  const rawToken = generateShareToken();

  if (isE2EMockEnabled()) {
    mockPublishQuestionnaire(idParse.data, rawToken);
    return {
      shareUrl: buildShareUrl(publicEnv.NEXT_PUBLIC_APP_URL, rawToken),
      token: rawToken,
    };
  }

  const supabase = await createClient();

  const { data: version, error: versionError } = await supabase
    .from("questionnaire_versions")
    .insert({
      questionnaire_id: idParse.data,
      questions: parsedStructure.data,
    })
    .select("id")
    .single();

  if (versionError || !version) {
    return { error: "Couldn’t publish. Your draft is unchanged — try again." };
  }

  // Keep one active link per questionnaire: deactivate prior links.
  const { data: priorVersions } = await supabase
    .from("questionnaire_versions")
    .select("id")
    .eq("questionnaire_id", idParse.data);

  const priorIds = (priorVersions ?? [])
    .map((row) => row.id)
    .filter((vid) => vid !== version.id);

  if (priorIds.length > 0) {
    await supabase
      .from("share_links")
      .update({ is_active: false })
      .in("questionnaire_version_id", priorIds);
  }

  const { error: linkError } = await supabase.from("share_links").insert({
    questionnaire_version_id: version.id,
    token: rawToken,
    token_hash: hashShareToken(rawToken),
    is_active: true,
  });

  if (linkError) {
    return { error: "Couldn’t publish. Your draft is unchanged — try again." };
  }

  const { error: statusError } = await supabase
    .from("questionnaires")
    .update({ status: "published" })
    .eq("id", idParse.data)
    .eq("owner_id", user.id);

  if (statusError) {
    return { error: "Couldn’t publish. Your draft is unchanged — try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/questionnaires/${idParse.data}`);
  revalidatePath(`/dashboard/questionnaires/${idParse.data}/share`);

  return {
    shareUrl: buildShareUrl(publicEnv.NEXT_PUBLIC_APP_URL, rawToken),
    token: rawToken,
  };
}

export async function setQuestionnaireSharing(
  questionnaireId: string,
  enabled: boolean,
): Promise<ToggleShareState> {
  const user = await requireUser();
  const idParse = idSchema.safeParse(questionnaireId);
  if (!idParse.success) {
    return { error: "Invalid questionnaire." };
  }

  const nextStatus = enabled ? "published" : "disabled";

  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const row = store.questionnaires.get(idParse.data);
    if (!row || row.owner_id !== user.id) {
      return { error: "Questionnaire not found." };
    }
    if (row.status === "draft" && enabled) {
      return { error: "Publish the questionnaire before enabling the link." };
    }
    row.status = nextStatus;
    const links = [...store.shareLinks.values()]
      .map((link) => ({
        link,
        version: store.versions.get(link.questionnaire_version_id),
      }))
      .filter((entry) => entry.version?.questionnaire_id === idParse.data)
      .sort((a, b) =>
        (b.link.created_at ?? "").localeCompare(a.link.created_at ?? ""),
      );
    for (const entry of links) {
      entry.link.is_active = false;
    }
    if (enabled && links[0]) {
      links[0].link.is_active = true;
    }
    return { status: nextStatus };
  }

  const supabase = await createClient();
  const { data: existing, error: loadError } = await supabase
    .from("questionnaires")
    .select("id, status")
    .eq("id", idParse.data)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (loadError || !existing) {
    return { error: "Questionnaire not found." };
  }

  if (existing.status === "draft") {
    return { error: "Publish the questionnaire before enabling the link." };
  }

  const { error } = await supabase
    .from("questionnaires")
    .update({ status: nextStatus })
    .eq("id", idParse.data)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "Couldn’t update sharing. Try again." };
  }

  const { data: versions } = await supabase
    .from("questionnaire_versions")
    .select("id, published_at")
    .eq("questionnaire_id", idParse.data)
    .order("published_at", { ascending: false });

  const versionIds = (versions ?? []).map((row) => row.id);
  if (versionIds.length > 0) {
    if (!enabled) {
      await supabase
        .from("share_links")
        .update({ is_active: false })
        .in("questionnaire_version_id", versionIds);
    } else if (versions?.[0]) {
      await supabase
        .from("share_links")
        .update({ is_active: true })
        .eq("questionnaire_version_id", versions[0].id);
    }
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/questionnaires/${idParse.data}`);
  revalidatePath(`/dashboard/questionnaires/${idParse.data}/share`);
  revalidatePath(`/dashboard/questionnaires/${idParse.data}/responses`);

  return { status: nextStatus };
}

export async function duplicateQuestionnaire(
  questionnaireId: string,
): Promise<ManageQuestionnaireState> {
  const user = await requireUser();
  const idParse = idSchema.safeParse(questionnaireId);
  if (!idParse.success) {
    return { error: "Invalid questionnaire." };
  }

  const source = await getQuestionnaireForUser(user.id, idParse.data);
  if (!source) {
    return { error: "Questionnaire not found." };
  }

  const title = `${source.title} (copy)`.slice(0, 200);
  const draft_structure = {
    ...source.draft_structure,
    title,
  };

  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    store.questionnaires.set(id, {
      id,
      owner_id: user.id,
      title,
      description: source.description,
      original_prompt: source.original_prompt,
      draft_structure,
      status: "draft",
      created_at: now,
      updated_at: now,
    });
    revalidatePath("/dashboard");
    redirect(`/dashboard/questionnaires/${id}`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questionnaires")
    .insert({
      owner_id: user.id,
      title,
      description: source.description,
      original_prompt: source.original_prompt,
      draft_structure,
      status: "draft",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Couldn’t duplicate questionnaire. Try again." };
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard/questionnaires/${data.id}`);
}

export async function deleteQuestionnaire(
  questionnaireId: string,
): Promise<ManageQuestionnaireState> {
  const user = await requireUser();
  const idParse = idSchema.safeParse(questionnaireId);
  if (!idParse.success) {
    return { error: "Invalid questionnaire." };
  }

  if (isE2EMockEnabled()) {
    const store = getE2EStore();
    const row = store.questionnaires.get(idParse.data);
    if (!row || row.owner_id !== user.id) {
      return { error: "Questionnaire not found." };
    }
    const versionIds = [...store.versions.values()]
      .filter((v) => v.questionnaire_id === idParse.data)
      .map((v) => v.id);
    for (const [sid, submission] of store.submissions) {
      if (versionIds.includes(submission.questionnaire_version_id)) {
        store.submissions.delete(sid);
      }
    }
    for (const [lid, link] of store.shareLinks) {
      if (versionIds.includes(link.questionnaire_version_id)) {
        store.shareLinks.delete(lid);
      }
    }
    for (const vid of versionIds) {
      store.versions.delete(vid);
    }
    store.questionnaires.delete(idParse.data);
    revalidatePath("/dashboard");
    redirect("/dashboard");
  }

  const supabase = await createClient();

  const { data: versions } = await supabase
    .from("questionnaire_versions")
    .select("id")
    .eq("questionnaire_id", idParse.data);

  const versionIds = (versions ?? []).map((row) => row.id);
  if (versionIds.length > 0) {
    // submissions.share_link_id is ON DELETE RESTRICT — clear submissions first.
    await supabase
      .from("submissions")
      .delete()
      .in("questionnaire_version_id", versionIds);
  }

  const { error } = await supabase
    .from("questionnaires")
    .delete()
    .eq("id", idParse.data)
    .eq("owner_id", user.id);

  if (error) {
    return { error: "Couldn’t delete questionnaire. Try again." };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
