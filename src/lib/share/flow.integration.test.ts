import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  getE2EStore,
  isE2EMockEnabled,
  mockPublishQuestionnaire,
  mockResolveShare,
  mockSubmitShare,
  resetE2EStore,
  seedE2EDraft,
} from "@/lib/e2e/mock-store";
import { validateAnswers } from "@/lib/share/answers";
import { generateShareToken } from "@/lib/share/token";

describe("publish → submit → collect (mock store)", () => {
  const previous = process.env.FORMBRIEFLY_E2E_MOCK;

  beforeEach(() => {
    process.env.FORMBRIEFLY_E2E_MOCK = "1";
    resetE2EStore();
  });

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.FORMBRIEFLY_E2E_MOCK;
    } else {
      process.env.FORMBRIEFLY_E2E_MOCK = previous;
    }
    resetE2EStore();
  });

  it("keeps mock mode gated and closes the loop idempotently", () => {
    expect(isE2EMockEnabled()).toBe(true);

    const draft = seedE2EDraft();
    const token = generateShareToken();
    mockPublishQuestionnaire(draft.id, token);

    const resolved = mockResolveShare(token);
    expect(resolved.status).toBe("active");
    if (resolved.status !== "active") return;

    const validated = validateAnswers(resolved.questions, {
      "q-name": "Acme Studio",
      "q-goal": "More qualified leads",
    });
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    const retryKey = "11111111-1111-4111-8111-111111111111";
    const first = mockSubmitShare(token, validated.answers, retryKey);
    const second = mockSubmitShare(token, validated.answers, retryKey);
    expect(first).toBe(second);

    const store = getE2EStore();
    const submissions = [...store.submissions.values()];
    expect(submissions).toHaveLength(1);
    expect(submissions[0]?.answers["q-name"]).toBe("Acme Studio");
  });
});
