import Link from "next/link";

import { AuthForm } from "@/components/auth-form";
import { requestPasswordReset } from "@/lib/auth/actions";

export default function ForgotPasswordPage() {
  return (
    <AuthForm
      title="Recover password"
      description="We’ll email you a link to choose a new password."
      action={requestPasswordReset}
      submitLabel="Send recovery link"
      fields={[
        {
          name: "email",
          label: "Email",
          type: "email",
          autoComplete: "email",
          placeholder: "you@studio.com",
        },
      ]}
      footer={
        <p>
          Remembered it?{" "}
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
