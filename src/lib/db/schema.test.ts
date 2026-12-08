import { describe, expect, it } from "vitest";

import {
  createQuestionnaireInputSchema,
  questionnaireListItemSchema,
  questionnaireStatusSchema,
  shareLinkSchema,
  submissionSchema,
} from "./schema";

describe("questionnaireStatusSchema", () => {
  it("accepts PRD statuses", () => {
    expect(questionnaireStatusSchema.parse("draft")).toBe("draft");
    expect(questionnaireStatusSchema.parse("published")).toBe("published");
    expect(questionnaireStatusSchema.parse("disabled")).toBe("disabled");
  });

  it("rejects unknown statuses", () => {
    expect(() => questionnaireStatusSchema.parse("archived")).toThrow();
  });
});

describe("createQuestionnaireInputSchema", () => {
  it("defaults a title when omitted", () => {
    const result = createQuestionnaireInputSchema.parse({});
    expect(result.title).toBe("Untitled questionnaire");
  });

  it("trims titles", () => {
    const result = createQuestionnaireInputSchema.parse({
      title: "  Client brief  ",
    });
    expect(result.title).toBe("Client brief");
  });

  it("rejects empty titles", () => {
    expect(() =>
      createQuestionnaireInputSchema.parse({ title: "   " }),
    ).toThrow();
  });
});

describe("questionnaireListItemSchema", () => {
  it("accepts a dashboard list row", () => {
    const row = questionnaireListItemSchema.parse({
      id: "11111111-1111-4111-8111-111111111111",
      title: "Agency discovery",
      status: "draft",
      created_at: "2026-12-08T00:00:00.000Z",
      updated_at: "2026-12-08T00:00:00.000Z",
    });
    expect(row.title).toBe("Agency discovery");
  });
});

describe("shareLinkSchema + submissionSchema", () => {
  it("requires a token hash and retry key", () => {
    const link = shareLinkSchema.parse({
      id: "22222222-2222-4222-8222-222222222222",
      questionnaire_version_id: "33333333-3333-4333-8333-333333333333",
      token_hash: "abc123",
      is_active: true,
      created_at: "2026-12-08T00:00:00.000Z",
    });
    expect(link.is_active).toBe(true);

    const submission = submissionSchema.parse({
      id: "44444444-4444-4444-8444-444444444444",
      questionnaire_version_id: link.questionnaire_version_id,
      share_link_id: link.id,
      answers: { q1: "Acme Co" },
      retry_key: "retry-1",
      submitted_at: "2026-12-08T00:00:00.000Z",
    });
    expect(submission.retry_key).toBe("retry-1");
  });
});
