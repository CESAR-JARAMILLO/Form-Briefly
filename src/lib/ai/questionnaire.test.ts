import { describe, expect, it } from "vitest";

import {
  buildGenerationSystemPrompt,
  generatedQuestionnaireSchema,
} from "./questionnaire";

describe("generatedQuestionnaireSchema", () => {
  it("accepts a minimal valid questionnaire", () => {
    const result = generatedQuestionnaireSchema.parse({
      title: "Client discovery",
      questions: [
        {
          id: "q1",
          type: "short_text",
          label: "What is your company name?",
          required: true,
        },
      ],
    });

    expect(result.title).toBe("Client discovery");
    expect(result.questions).toHaveLength(1);
  });
});

describe("buildGenerationSystemPrompt", () => {
  it("mentions questionnaires", () => {
    expect(buildGenerationSystemPrompt().toLowerCase()).toContain(
      "questionnaire",
    );
  });
});
