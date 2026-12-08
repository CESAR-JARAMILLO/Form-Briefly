import { describe, expect, it } from "vitest";

import {
  aiGeneratedQuestionnaireSchema,
  buildGenerationSystemPrompt,
  createEmptyQuestion,
  generatedQuestionnaireSchema,
  getDraftIssues,
  normalizeGeneratedQuestionnaire,
  questionTypeSchema,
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

  it("accepts every MVP field type", () => {
    const types = questionTypeSchema.options;
    const result = generatedQuestionnaireSchema.parse({
      title: "All fields",
      questions: types.map((type, index) => ({
        id: `q${index}`,
        type,
        label: type === "section" ? `Section ${index}` : `Question ${index}`,
        required: type !== "section",
        options:
          type === "single_choice" ||
          type === "multiple_choice" ||
          type === "dropdown"
            ? ["A", "B"]
            : undefined,
      })),
    });

    expect(result.questions).toHaveLength(types.length);
  });
});

describe("aiGeneratedQuestionnaireSchema", () => {
  it("accepts nullable description and options for model output", () => {
    const result = aiGeneratedQuestionnaireSchema.parse({
      title: "Agency brief",
      description: null,
      questions: [
        {
          id: "q1",
          type: "yes_no",
          label: "Do you sell online?",
          description: null,
          required: true,
          options: null,
        },
      ],
    });

    expect(result.questions[0]?.options).toBeNull();
  });
});

describe("normalizeGeneratedQuestionnaire", () => {
  it("fills missing ids and seeds choice options", () => {
    const { questionnaire, corrected, issues } = normalizeGeneratedQuestionnaire(
      {
        title: "Retail discovery",
        questions: [
          {
            type: "single_choice",
            label: "Primary goal?",
            required: true,
            options: [],
          },
        ],
      },
    );

    expect(corrected).toBe(true);
    expect(questionnaire.questions[0]?.id).toBeTruthy();
    expect(questionnaire.questions[0]?.options).toEqual([
      "Option 1",
      "Option 2",
    ]);
    expect(issues.some((issue) => /options/i.test(issue.message))).toBe(true);
  });

  it("coerces unknown types to short_text", () => {
    const { questionnaire, corrected } = normalizeGeneratedQuestionnaire({
      title: "Fix types",
      questions: [
        {
          id: "q1",
          type: "magic_input",
          label: "Anything else?",
          required: false,
        },
      ],
    });

    expect(corrected).toBe(true);
    expect(questionnaire.questions[0]?.type).toBe("short_text");
  });

  it("creates a fallback question when AI returns nothing usable", () => {
    const { questionnaire, issues } = normalizeGeneratedQuestionnaire({
      title: "",
      questions: [],
    });

    expect(questionnaire.title).toBe("Untitled questionnaire");
    expect(questionnaire.questions).toHaveLength(1);
    expect(issues.length).toBeGreaterThan(0);
  });

  it("keeps sections non-required", () => {
    const { questionnaire } = normalizeGeneratedQuestionnaire({
      title: "With section",
      questions: [
        {
          id: "s1",
          type: "section",
          label: "About the business",
          required: true,
        },
        {
          id: "q1",
          type: "long_text",
          label: "Describe your offer",
          required: true,
        },
      ],
    });

    expect(questionnaire.questions[0]?.required).toBe(false);
  });
});

describe("getDraftIssues", () => {
  it("flags missing labels and incomplete options", () => {
    const issues = getDraftIssues({
      title: "Draft",
      questions: [
        {
          id: "q1",
          type: "dropdown",
          label: "   ",
          required: true,
          options: ["Only one"],
        },
      ],
    });

    expect(issues.map((issue) => issue.message)).toEqual(
      expect.arrayContaining([
        "Add a label before publishing.",
        "Add at least two options.",
      ]),
    );
  });

  it("returns no issues for a clean draft", () => {
    expect(
      getDraftIssues({
        title: "Clean",
        questions: [
          {
            id: "q1",
            type: "email",
            label: "Client email",
            required: true,
          },
        ],
      }),
    ).toEqual([]);
  });
});

describe("createEmptyQuestion", () => {
  it("seeds options for choice types", () => {
    expect(createEmptyQuestion("multiple_choice").options).toEqual([
      "Option 1",
      "Option 2",
    ]);
    expect(createEmptyQuestion("section").required).toBe(false);
  });
});

describe("buildGenerationSystemPrompt", () => {
  it("mentions questionnaires and supported guidance", () => {
    const prompt = buildGenerationSystemPrompt().toLowerCase();
    expect(prompt).toContain("questionnaire");
    expect(prompt).toContain("section");
  });
});
