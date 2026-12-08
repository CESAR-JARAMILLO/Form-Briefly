import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { getSessionUser } from "@/lib/auth/session";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-[radial-gradient(circle_at_top,_#ecfdf5,_#fafafa_50%)]">
      <Suspense
        fallback={
          <HomeChrome user={null} loading />
        }
      >
        <HomeWithSession />
      </Suspense>
    </div>
  );
}

async function HomeWithSession() {
  const user = await getSessionUser();
  return <HomeChrome user={user} />;
}

function HomeChrome({
  user,
  loading = false,
}: {
  user: { email?: string | null } | null;
  loading?: boolean;
}) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <span className="text-lg font-semibold tracking-tight text-zinc-950">
          FormBriefly
        </span>
        <div className="flex items-center gap-3 text-sm">
          {loading ? (
            <span className="rounded-lg px-3 py-2 text-zinc-400">Loading…</span>
          ) : user ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 font-medium text-zinc-700 hover:bg-white/70"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-6 pb-24 pt-10 text-center">
        <Image
          src="/icon.svg"
          alt="FormBriefly"
          width={64}
          height={64}
          priority
        />
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
            FormBriefly
          </h1>
          <p className="text-xl text-zinc-700">
            One prompt. Client-ready questionnaires.
          </p>
          <p className="mx-auto max-w-xl text-base text-zinc-500">
            Generate tailored client questionnaires with AI, share a link, and
            collect answers without manually building a form.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={user ? "/dashboard" : "/signup"}
            className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-900"
          >
            {user ? "Go to dashboard" : "Create free account"}
          </Link>
          {!user ? (
            <Link
              href="/login"
              className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
            >
              Sign in
            </Link>
          ) : null}
        </div>
      </main>
    </>
  );
}
