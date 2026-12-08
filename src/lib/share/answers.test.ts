import { describe, expect, it } from "vitest";

import { validateAnswers } from "./answers";

const questions = [
  {
    id: "name",
    type: "short_text" as const,
    label: "Name",
    required: true,
  },
  {
    id: "goals",
    type: "multiple_choice" as const,
    label: "Goals",
    required: true,
    options: ["Leads", "Sales"],
  },
  {
    id: "site",
    type: "url" as const,
    label: "Website",
    required: false,
  },
  {
    id: "rating",
    type: "rating" as const,
    label: "Priority",
    required: true,
  },
];

describe("validateAnswers", () => {
  it("accepts a complete valid payload", () => {
    const result = validateAnswers(
      { questions },
      {
        name: "Acme",
        goals: ["Leads"],
        site: "https://acme.example",
        rating: 4,
      },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.answers.name).toBe("Acme");
      expect(result.answers.goals).toEqual(["Leads"]);
      expect(result.answers.rating).toBe(4);
    }
  });

  it("returns field errors for required and invalid values", () => {
    const result = validateAnswers(
      { questions },
      {
        name: "  ",
        goals: [],
        site: "not-a-url",
        rating: 9,
      },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((e) => e.questionId).sort()).toEqual([
        "goals",
        "name",
        "rating",
        "site",
      ]);
    }
  });

  it("skips section headings", () => {
    const result = validateAnswers(
      {
        questions: [
          {
            id: "sec",
            type: "section",
            label: "About you",
            required: false,
          },
          ...questions,
        ],
      },
      {
        name: "Acme",
        goals: ["Sales"],
        rating: 1,
      },
    );
    expect(result.ok).toBe(true);
  });
});
