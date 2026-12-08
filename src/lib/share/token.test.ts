import { describe, expect, it } from "vitest";

import { buildShareUrl, generateShareToken, hashShareToken } from "./token";

describe("share tokens", () => {
  it("generates unique url-safe tokens", () => {
    const a = generateShareToken();
    const b = generateShareToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("hashes with sha256 hex like Postgres", () => {
    expect(hashShareToken("demo-token")).toHaveLength(64);
    expect(hashShareToken("demo-token")).toMatch(/^[a-f0-9]+$/);
    expect(hashShareToken("demo-token")).toBe(hashShareToken("demo-token"));
    expect(hashShareToken("demo-token")).not.toBe(hashShareToken("other"));
  });

  it("builds public share urls", () => {
    expect(buildShareUrl("http://localhost:3000/", "abc_123")).toBe(
      "http://localhost:3000/q/abc_123",
    );
  });
});
