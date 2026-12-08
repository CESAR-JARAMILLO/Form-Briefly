import { notFound } from "next/navigation";

import { SharePanel } from "@/components/questionnaires/share-panel";
import { getDraftIssues } from "@/lib/ai/questionnaire";
import { requireUser } from "@/lib/auth/session";
import {
  getActiveShareForQuestionnaire,
  getQuestionnaireForUser,
} from "@/lib/questionnaires/queries";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function QuestionnaireSharePage({ params }: PageProps) {
  const user = await requireUser();
  const { id } = await params;
  const questionnaire = await getQuestionnaireForUser(user.id, id);

  if (!questionnaire) {
    notFound();
  }

  const share = await getActiveShareForQuestionnaire(user.id, id);
  const canPublish = getDraftIssues(questionnaire.draft_structure).length === 0;

  return (
    <SharePanel
      questionnaireId={questionnaire.id}
      title={questionnaire.title}
      status={questionnaire.status}
      initialShareUrl={share?.shareUrl ?? null}
      canPublish={canPublish}
    />
  );
}
