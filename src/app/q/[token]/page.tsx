import Link from "next/link";
import { Suspense } from "react";

import { PublicForm } from "@/components/questionnaires/public-form";
import { resolvePublicShare } from "@/lib/share/actions";

type PageProps = {
  params: Promise<{ token: string }>;
};

export default function PublicSharePage({ params }: PageProps) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[560px] flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm font-bold tracking-[-0.02em] text-[var(--fb-ink-950)]"
        >
          FormBriefly
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-6 py-12 text-center text-sm text-[var(--fb-ink-700)]">
            Loading questionnaire…
          </div>
        }
      >
        <PublicShareContent params={params} />
      </Suspense>
    </div>
  );
}

async function PublicShareContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token: raw } = await params;
  const token = decodeURIComponent(raw);
  const resolved = await resolvePublicShare(token);

  if (resolved.status === "active") {
    return (
      <PublicForm
        token={token}
        title={resolved.title}
        description={resolved.description}
        questions={resolved.questions}
      />
    );
  }

  return (
    <div className="rounded-[var(--fb-radius-lg)] border border-[var(--fb-ink-200)] bg-[var(--fb-surface)] px-6 py-12 text-center">
      <h1 className="text-[length:var(--fb-h1)] font-semibold tracking-tight text-[var(--fb-ink-950)]">
        {resolved.status === "unavailable"
          ? "This questionnaire isn’t available."
          : "This link is invalid or expired."}
      </h1>
      <p className="mt-3 text-sm text-[var(--fb-ink-700)]">
        Ask the sender for an updated link if you still need to respond.
      </p>
    </div>
  );
}
