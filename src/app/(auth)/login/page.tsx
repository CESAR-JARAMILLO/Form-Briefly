import Link from "next/link";

import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/lib/auth/actions";

export default function LoginPage() {
  return (
    <AuthForm
      title="Sign in"
      description="Access your private dashboard and questionnaires."
      action={signIn}
      submitLabel="Sign in"
      fields={[
        {
          name: "email",
          label: "Email",
          type: "email",
          autoComplete: "email",
          placeholder: "you@studio.com",
        },
        {
          name: "password",
          label: "Password",
          type: "password",
          autoComplete: "current-password",
        },
      ]}
      footer={
        <div className="space-y-2">
          <p>
            No account?{" "}
            <Link
              href="/signup"
              className="font-medium text-teal-800 hover:underline"
            >
              Create one
            </Link>
          </p>
          <p>
            <Link
              href="/forgot-password"
              className="font-medium text-teal-800 hover:underline"
            >
              Forgot password?
            </Link>
          </p>
        </div>
      }
    />
  );
}
