import Link from "next/link";

import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/auth/actions";

export default function SignUpPage() {
  return (
    <AuthForm
      title="Create account"
      description="Start generating client questionnaires from a single prompt."
      action={signUp}
      submitLabel="Create account"
      fields={[
        {
          name: "name",
          label: "Name",
          autoComplete: "name",
          required: false,
          placeholder: "Alex Rivera",
        },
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
          autoComplete: "new-password",
        },
      ]}
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-teal-800 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    />
  );
}
