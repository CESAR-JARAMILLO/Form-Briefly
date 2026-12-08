import { describe, expect, it } from "vitest";

import {
  exportSubmissionJson,
  exportSubmissionMarkdown,
} from "./export";

const payload = {
  questionnaireTitle: "Discovery",
  submittedAt: "2026-12-08T15:30:00.000Z",
  versionPublishedAt: "2026-12-01T12:00:00.000Z",
  questions: [
    {
      id: "sec",
      type: "section" as const,
      label: "Basics",
      required: false,
    },
    {
      id: "name",
      type: "short_text" as const,
      label: "Company",
      required: true,
    },
    {
      id: "ready",
      type: "yes_no" as const,
      label: "Ready to start?",
      required: true,
    },
  ],
  answers: {
    name: "Acme Co",
    ready: true,
  },
};

describe("exportSubmissionMarkdown", () => {
  it("includes questions, answers, and section headings", () => {
    const md = exportSubmissionMarkdown(payload);
    expect(md).toContain("# Discovery");
    expect(md).toContain("## Basics");
    expect(md).toContain("### Company");
    expect(md).toContain("Acme Co");
    expect(md).toContain("Yes");
  });
});

describe("exportSubmissionJson", () => {
  it("emits structured responses without section rows", () => {
    const json = JSON.parse(exportSubmissionJson(payload));
    expect(json.questionnaireTitle).toBe("Discovery");
    expect(json.responses).toHaveLength(2);
    expect(json.responses[0]).toMatchObject({
      id: "name",
      answer: "Acme Co",
    });
  });
});
