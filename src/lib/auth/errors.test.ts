import { describe, expect, it } from "vitest";

import { mapAuthError } from "./errors";

describe("mapAuthError", () => {
  it("maps invalid credentials", () => {
    expect(
      mapAuthError({ message: "Invalid login credentials" }),
    ).toMatch(/invalid email or password/i);
  });

  it("maps existing accounts", () => {
    expect(
      mapAuthError({ message: "User already registered" }),
    ).toMatch(/already exists/i);
  });

  it("maps service failures", () => {
    expect(mapAuthError({ status: 503, message: "" })).toMatch(
      /unavailable/i,
    );
  });

  it("falls back to a generic message", () => {
    expect(mapAuthError({})).toMatch(/something went wrong/i);
  });
});
