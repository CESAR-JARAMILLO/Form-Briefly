import { afterEach, describe, expect, it } from "vitest";

import {
  checkSubmitIpRateLimit,
  getSubmitHourlyLimit,
  resetSubmitIpRateLimitForTests,
} from "./rate-limit";

afterEach(() => {
  resetSubmitIpRateLimitForTests();
  delete process.env.PUBLIC_SUBMIT_HOURLY_LIMIT;
});

describe("checkSubmitIpRateLimit", () => {
  it("allows traffic under the hourly cap", () => {
    process.env.PUBLIC_SUBMIT_HOURLY_LIMIT = "2";
    expect(checkSubmitIpRateLimit("1.1.1.1").allowed).toBe(true);
    expect(checkSubmitIpRateLimit("1.1.1.1").allowed).toBe(true);
    expect(checkSubmitIpRateLimit("1.1.1.1").allowed).toBe(false);
    expect(checkSubmitIpRateLimit("2.2.2.2").allowed).toBe(true);
  });

  it("defaults to a positive limit", () => {
    expect(getSubmitHourlyLimit()).toBeGreaterThan(0);
  });
});
