import { createHash, randomBytes } from "node:crypto";

/** URL-safe share token (capability URL). */
export function generateShareToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Match Postgres `hash_share_token` (sha256 hex). */
export function hashShareToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export function buildShareUrl(origin: string, rawToken: string): string {
  const base = origin.replace(/\/$/, "");
  return `${base}/q/${encodeURIComponent(rawToken)}`;
}
