import { describe, expect, it } from "vitest";

import { buildSubmissionNotificationContent } from "./submission-notification";

describe("buildSubmissionNotificationContent", () => {
  it("uses questionnaire title in subject and links to the response", () => {
    const content = buildSubmissionNotificationContent({
      recipient: "owner@example.com",
      questionnaireTitle: "Agency discovery",
      questionnaireId: "11111111-1111-4111-8111-111111111111",
      submissionId: "22222222-2222-4222-8222-222222222222",
      submittedAt: "2026-12-08T15:30:00.000Z",
    });

    expect(content.subject).toBe("New response: Agency discovery");
    expect(content.text).toContain("Agency discovery");
    expect(content.html).toContain("View response");
    expect(content.url).toContain(
      "/dashboard/questionnaires/11111111-1111-4111-8111-111111111111/responses/22222222-2222-4222-8222-222222222222",
    );
  });
});
