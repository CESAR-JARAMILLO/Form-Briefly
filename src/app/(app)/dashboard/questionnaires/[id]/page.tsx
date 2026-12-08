import { notFound } from "next/navigation";

import { QuestionnaireEditor } from "@/components/questionnaires/questionnaire-editor";
import { requireUser } from "@/lib/auth/session";
import { getQuestionnaireForUser } from "@/lib/questionnaires/queries";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function QuestionnaireDetailPage({ params }: PageProps) {
  const user = await requireUser();
  const { id } = await params;
  const questionnaire = await getQuestionnaireForUser(user.id, id);

  if (!questionnaire) {
    notFound();
  }

  return (
    <QuestionnaireEditor
      id={questionnaire.id}
      status={questionnaire.status}
      originalPrompt={questionnaire.original_prompt}
      initial={questionnaire.draft_structure}
    />
  );
}
