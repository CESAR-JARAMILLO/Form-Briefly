import { expect, test } from "@playwright/test";

test("home page shows FormBriefly", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "FormBriefly" })).toBeVisible();
  await expect(page.getByRole("link", { name: /sign in/i }).first()).toBeVisible();
});

test("auth pages render", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();

  await page.goto("/signup");
  await expect(
    page.getByRole("heading", { name: "Create account" }),
  ).toBeVisible();
});
