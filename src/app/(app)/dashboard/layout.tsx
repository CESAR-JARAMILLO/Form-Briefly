import Link from "next/link";
import { Suspense } from "react";

import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full flex-1 items-center justify-center text-sm text-[var(--fb-ink-500)]">
          Loading…
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-[var(--fb-ink-200)] bg-[var(--fb-surface)]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-lg font-bold tracking-[-0.02em] text-[var(--fb-ink-950)]"
            >
              FormBriefly
            </Link>
            <nav className="hidden text-sm text-[var(--fb-ink-700)] sm:block">
              <Link
                href="/dashboard"
                className="hover:text-[var(--fb-ink-950)]"
              >
                Questionnaires
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-[var(--fb-ink-700)]">
            <span className="hidden max-w-[14rem] truncate sm:inline">
              {user.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-[var(--fb-radius-md)] border border-[var(--fb-ink-300)] px-3 py-1.5 font-medium text-[var(--fb-ink-950)] hover:bg-[var(--fb-paper)]"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
