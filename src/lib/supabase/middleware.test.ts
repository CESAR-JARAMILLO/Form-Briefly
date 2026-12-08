import { describe, expect, it } from "vitest";

/**
 * Route-gate rules used by updateSession (kept pure for unit coverage).
 * Integration with live Supabase cookies is covered at the edge in middleware.
 */
export function shouldRedirectUnauthenticated(
  pathname: string,
  hasUser: boolean,
): boolean {
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/update-password");
  return isProtected && !hasUser;
}

export function shouldRedirectAuthenticatedAwayFromAuthPages(
  pathname: string,
  hasUser: boolean,
): boolean {
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password";
  return isAuthPage && hasUser;
}

describe("auth-gated route behavior", () => {
  it("sends anonymous users away from the dashboard", () => {
    expect(shouldRedirectUnauthenticated("/dashboard", false)).toBe(true);
    expect(
      shouldRedirectUnauthenticated("/dashboard/questionnaires/new", false),
    ).toBe(true);
    expect(shouldRedirectUnauthenticated("/", false)).toBe(false);
  });

  it("allows authenticated users into the dashboard", () => {
    expect(shouldRedirectUnauthenticated("/dashboard", true)).toBe(false);
  });

  it("keeps signed-in users off auth entry pages", () => {
    expect(
      shouldRedirectAuthenticatedAwayFromAuthPages("/login", true),
    ).toBe(true);
    expect(
      shouldRedirectAuthenticatedAwayFromAuthPages("/signup", true),
    ).toBe(true);
    expect(
      shouldRedirectAuthenticatedAwayFromAuthPages("/forgot-password", true),
    ).toBe(true);
    expect(
      shouldRedirectAuthenticatedAwayFromAuthPages("/login", false),
    ).toBe(false);
  });
});
