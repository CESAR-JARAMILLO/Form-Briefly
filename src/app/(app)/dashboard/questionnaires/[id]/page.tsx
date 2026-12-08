import Link from "next/link";
import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function QuestionnaireDetailPage({ params }: PageProps) {
  const user = await requireUser();
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("questionnaires")
    .select("id, title, description, status, updated_at")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-sm text-zinc-500">
          <Link href="/dashboard" className="hover:text-zinc-800">
            Questionnaires
          </Link>
          {" / "}
          {data.title}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          {data.title}
        </h1>
        {data.description ? (
          <p className="text-zinc-600">{data.description}</p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-8">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-800">
          Status: {data.status}
        </p>
        <p className="mt-3 text-zinc-700">
          Draft saved. The editor, AI generation, and preview arrive in the next
          engineering task.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex text-sm font-medium text-teal-800 hover:underline"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
