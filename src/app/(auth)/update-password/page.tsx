import { AuthForm } from "@/components/auth-form";
import { updatePassword } from "@/lib/auth/actions";

export default function UpdatePasswordPage() {
  return (
    <AuthForm
      title="Choose a new password"
      description="Set a new password for your FormBriefly account."
      action={updatePassword}
      submitLabel="Update password"
      fields={[
        {
          name: "password",
          label: "New password",
          type: "password",
          autoComplete: "new-password",
        },
        {
          name: "confirmPassword",
          label: "Confirm password",
          type: "password",
          autoComplete: "new-password",
        },
      ]}
    />
  );
}
