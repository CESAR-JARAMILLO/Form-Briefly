import { expect, test } from "@playwright/test";

test.describe("publish → submit → owner response", () => {
  test("owner publishes, client submits, owner sees response", async ({
    page,
    request,
  }) => {
    const seed = await request.post("/api/e2e/seed");
    expect(seed.ok()).toBeTruthy();
    const { questionnaireId } = (await seed.json()) as {
      questionnaireId: string;
    };

    await page.goto(`/dashboard/questionnaires/${questionnaireId}/share`);
    await expect(
      page.getByRole("heading", { name: "E2E discovery brief" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Publish & get link" }).click();
    const shareInput = page.locator("input[readonly]").first();
    await expect(shareInput).toHaveValue(/\/q\//);

    const shareUrl = await shareInput.inputValue();
    const token = shareUrl.split("/q/")[1];
    expect(token).toBeTruthy();

    await page.goto(`/q/${token}`);
    await expect(
      page.getByRole("heading", { name: "E2E discovery brief" }),
    ).toBeVisible();

    await page.getByLabel("Company name").fill("Acme Studio");
    await page.getByLabel("Primary goal").fill("More qualified leads");
    await page.getByRole("button", { name: "Submit answers" }).click();

    await expect(
      page.getByRole("heading", {
        name: "Thanks — your answers were sent.",
      }),
    ).toBeVisible();

    await page.goto(`/dashboard/questionnaires/${questionnaireId}/responses`);
    await expect(page.getByText("Acme Studio")).toBeVisible();

    await page.getByRole("link", { name: "View" }).first().click();
    await expect(page.getByText("Acme Studio")).toBeVisible();
    await expect(page.getByText("More qualified leads")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Export Markdown" }),
    ).toBeVisible();
  });
});
