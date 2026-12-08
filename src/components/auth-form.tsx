"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { AuthActionState } from "@/lib/auth/actions";

type Field = {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  placeholder?: string;
};

type AuthFormProps = {
  title: string;
  description: string;
  action: (
    prev: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
  fields: Field[];
  submitLabel: string;
  footer?: React.ReactNode;
};

export function AuthForm({
  title,
  description,
  action,
  fields,
  submitLabel,
  footer,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="mb-8 space-y-2">
        <p className="text-sm font-medium tracking-wide text-teal-800 uppercase">
          FormBriefly
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
          {title}
        </h1>
        <p className="text-sm text-zinc-600">{description}</p>
      </div>

      <form action={formAction} className="space-y-4">
        {fields.map((field) => (
          <label key={field.name} className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-800">
              {field.label}
            </span>
            <input
              name={field.name}
              type={field.type ?? "text"}
              autoComplete={field.autoComplete}
              required={field.required ?? true}
              placeholder={field.placeholder}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none ring-teal-700/30 focus:border-teal-700 focus:ring-2"
            />
          </label>
        ))}

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {state.error}
          </p>
        ) : null}

        {state.success ? (
          <p
            role="status"
            className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-900"
          >
            {state.success}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Working…" : submitLabel}
        </button>
      </form>

      {footer ? <div className="mt-6 text-sm text-zinc-600">{footer}</div> : null}
    </div>
  );
}

export function AuthLinks() {
  return (
    <p>
      <Link href="/login" className="font-medium text-teal-800 hover:underline">
        Sign in
      </Link>
      {" · "}
      <Link
        href="/signup"
        className="font-medium text-teal-800 hover:underline"
      >
        Create account
      </Link>
    </p>
  );
}
