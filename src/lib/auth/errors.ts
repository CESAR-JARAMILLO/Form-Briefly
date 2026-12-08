/**
 * Map Supabase Auth errors to clear, user-facing messages (PRD §1).
 */
export function mapAuthError(error: {
  message?: string;
  code?: string;
  status?: number;
}): string {
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials") ||
    message.includes("invalid credentials")
  ) {
    return "Invalid email or password. Check your credentials and try again.";
  }

  if (
    code === "user_already_exists" ||
    message.includes("user already registered") ||
    message.includes("already been registered")
  ) {
    return "An account with this email already exists. Sign in or recover your password.";
  }

  if (
    code === "email_not_confirmed" ||
    message.includes("email not confirmed")
  ) {
    return "Confirm your email before signing in. Check your inbox for a confirmation link.";
  }

  if (
    code === "over_email_send_rate_limit" ||
    message.includes("rate limit") ||
    message.includes("email rate limit")
  ) {
    return "Too many attempts. Wait a moment and try again.";
  }

  if (
    code === "weak_password" ||
    message.includes("password should be at least") ||
    message.includes("weak password")
  ) {
    return "Choose a stronger password (at least 6 characters).";
  }

  if (
    message.includes("unable to validate email") ||
    message.includes("invalid email") ||
    code === "validation_failed"
  ) {
    return "Enter a valid email address.";
  }

  if (
    message.includes("network") ||
    message.includes("fetch failed") ||
    (error.status !== undefined && error.status >= 500)
  ) {
    return "Authentication service is unavailable. Please try again shortly.";
  }

  if (error.message && error.message.trim().length > 0) {
    return error.message;
  }

  return "Something went wrong with authentication. Please try again.";
}
