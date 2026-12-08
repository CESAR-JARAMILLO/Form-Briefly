import { Resend } from "resend";

import { getServerSecrets, publicEnv } from "@/lib/env";

export type SubmissionNotificationInput = {
  recipient: string;
  questionnaireTitle: string;
  questionnaireId: string;
  submissionId: string;
  submittedAt: string;
};

export type SubmissionNotificationResult =
  | { ok: true; id?: string }
  | { ok: false; error: string; skipped?: boolean };

function formatSubmittedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

function buildResponseUrl(questionnaireId: string, submissionId: string) {
  const origin = publicEnv.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  return `${origin}/dashboard/questionnaires/${questionnaireId}/responses/${submissionId}`;
}

export function buildSubmissionNotificationContent(
  input: SubmissionNotificationInput,
) {
  const title =
    input.questionnaireTitle.trim() || "your FormBriefly questionnaire";
  const subject = input.questionnaireTitle.trim()
    ? `New response: ${input.questionnaireTitle.trim()}`
    : "New response to your FormBriefly questionnaire";
  const submitted = formatSubmittedAt(input.submittedAt);
  const url = buildResponseUrl(input.questionnaireId, input.submissionId);

  const text = [
    "FormBriefly",
    "",
    "You received a new response",
    "",
    `Questionnaire: ${title}`,
    `Submitted: ${submitted}`,
    "",
    "View response:",
    url,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f5f7fa;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;color:#0b1220;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;">
      <p style="margin:0 0 20px;font-size:18px;font-weight:700;letter-spacing:-0.02em;">FormBriefly</p>
      <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">You received a new response</h1>
      <p style="margin:0 0 8px;font-size:15px;color:#334155;"><strong>Questionnaire:</strong> ${escapeHtml(title)}</p>
      <p style="margin:0 0 24px;font-size:15px;color:#334155;"><strong>Submitted:</strong> ${escapeHtml(submitted)}</p>
      <p style="margin:0 0 12px;">
        <a href="${escapeHtml(url)}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;font-size:14px;">View response</a>
      </p>
      <p style="margin:0 0 24px;font-size:13px;color:#64748b;word-break:break-all;">${escapeHtml(url)}</p>
      <p style="margin:0;font-size:12px;color:#64748b;">If the button doesn’t work, copy and paste the link into your browser.</p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
      <p style="margin:0;font-size:12px;color:#64748b;">You’re getting this because a client used your FormBriefly share link.</p>
    </div>
  </body>
</html>`;

  return { subject, text, html, url };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Send owner notification via Resend. Failures are returned, never thrown,
 * so callers can keep the saved submission as source of truth.
 */
export async function sendSubmissionNotification(
  input: SubmissionNotificationInput,
): Promise<SubmissionNotificationResult> {
  const secrets = getServerSecrets();

  if (!secrets.RESEND_API_KEY || !secrets.RESEND_FROM_EMAIL) {
    return {
      ok: false,
      skipped: true,
      error: "Resend is not configured.",
    };
  }

  const content = buildSubmissionNotificationContent(input);

  try {
    const resend = new Resend(secrets.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: secrets.RESEND_FROM_EMAIL,
      to: input.recipient,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, id: data?.id };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Email send failed.",
    };
  }
}
