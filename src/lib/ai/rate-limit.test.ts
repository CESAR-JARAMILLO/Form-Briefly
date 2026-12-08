import { afterEach, describe, expect, it, vi } from "vitest";

import { getGenerationHourlyLimit } from "./rate-limit";

describe("getGenerationHourlyLimit", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to 20", () => {
    vi.stubEnv("AI_GENERATION_HOURLY_LIMIT", "");
    expect(getGenerationHourlyLimit()).toBe(20);
  });

  it("reads a positive override", () => {
    vi.stubEnv("AI_GENERATION_HOURLY_LIMIT", "5");
    expect(getGenerationHourlyLimit()).toBe(5);
  });

  it("falls back when invalid", () => {
    vi.stubEnv("AI_GENERATION_HOURLY_LIMIT", "nope");
    expect(getGenerationHourlyLimit()).toBe(20);
  });
});
