import { z } from "zod";

import {
  type GeneratedQuestion,
  type GeneratedQuestionnaire,
} from "@/lib/ai/questionnaire";

export type AnswerValue = string | number | boolean | string[] | null;

export type AnswerMap = Record<string, AnswerValue>;

export type AnswerFieldError = {
  questionId: string;
  message: string;
};

export type AnswerValidationResult =
  | { ok: true; answers: AnswerMap }
  | { ok: false; errors: AnswerFieldError[] };

function isEmpty(value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function asString(value: AnswerValue | undefined): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

const emailSchema = z.email();
const urlSchema = z.url();

/**
 * Validate client answers against a published questionnaire version.
 * Sections are skipped. Unknown question ids are ignored.
 */
export function validateAnswers(
  questionnaire: Pick<GeneratedQuestionnaire, "questions">,
  rawAnswers: Record<string, unknown>,
): AnswerValidationResult {
  const errors: AnswerFieldError[] = [];
  const answers: AnswerMap = {};

  for (const question of questionnaire.questions) {
    if (question.type === "section") continue;

    const raw = rawAnswers[question.id];
    const result = validateOne(question, raw);

    if (result.error) {
      errors.push({ questionId: question.id, message: result.error });
      continue;
    }

    if (result.value !== undefined) {
      answers[question.id] = result.value;
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, answers };
}

function validateOne(
  question: GeneratedQuestion,
  raw: unknown,
): { value?: AnswerValue; error?: string } {
  const required = question.required;

  if (raw === undefined || raw === null || raw === "") {
    if (required) {
      return { error: requiredMessage(question) };
    }
    return { value: null };
  }

  switch (question.type) {
    case "short_text":
    case "long_text": {
      if (typeof raw !== "string") {
        return { error: "Enter a valid answer." };
      }
      const value = raw.trim();
      if (!value) {
        return required
          ? { error: requiredMessage(question) }
          : { value: null };
      }
      return { value };
    }
    case "single_choice":
    case "dropdown": {
      if (typeof raw !== "string") {
        return { error: "Select an option." };
      }
      const value = raw.trim();
      if (!value) {
        return required ? { error: "Select an option." } : { value: null };
      }
      const options = (question.options ?? []).map((o) => o.trim());
      if (!options.includes(value)) {
        return { error: "Select an option." };
      }
      return { value };
    }
    case "multiple_choice": {
      const list = Array.isArray(raw)
        ? raw.map(String)
        : typeof raw === "string"
          ? [raw]
          : null;
      if (!list) {
        return { error: "Select at least one option." };
      }
      const cleaned = list.map((v) => v.trim()).filter(Boolean);
      if (cleaned.length === 0) {
        return required
          ? { error: "Select at least one option." }
          : { value: null };
      }
      const options = new Set((question.options ?? []).map((o) => o.trim()));
      if (cleaned.some((v) => !options.has(v))) {
        return { error: "Select at least one option." };
      }
      return { value: cleaned };
    }
    case "yes_no": {
      if (raw !== true && raw !== false && raw !== "Yes" && raw !== "No") {
        if (typeof raw === "string") {
          const lowered = raw.trim().toLowerCase();
          if (lowered === "yes") return { value: true };
          if (lowered === "no") return { value: false };
        }
        return { error: "Choose yes or no." };
      }
      if (raw === "Yes") return { value: true };
      if (raw === "No") return { value: false };
      return { value: Boolean(raw) };
    }
    case "number": {
      const num =
        typeof raw === "number"
          ? raw
          : typeof raw === "string"
            ? Number(raw.trim())
            : NaN;
      if (!Number.isFinite(num)) {
        return { error: "Enter a valid number." };
      }
      return { value: num };
    }
    case "email": {
      if (typeof raw !== "string") {
        return { error: "Enter a valid email." };
      }
      const value = raw.trim();
      if (!value) {
        return required ? { error: "This field is required." } : { value: null };
      }
      if (!emailSchema.safeParse(value).success) {
        return { error: "Enter a valid email." };
      }
      return { value };
    }
    case "url": {
      if (typeof raw !== "string") {
        return { error: "Enter a valid URL." };
      }
      const value = raw.trim();
      if (!value) {
        return required ? { error: "This field is required." } : { value: null };
      }
      if (!urlSchema.safeParse(value).success) {
        return { error: "Enter a valid URL." };
      }
      return { value };
    }
    case "date": {
      if (typeof raw !== "string") {
        return { error: "Enter a valid date." };
      }
      const value = raw.trim();
      if (!value) {
        return required ? { error: "Choose a date." } : { value: null };
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
        return { error: "Enter a valid date." };
      }
      return { value };
    }
    case "rating": {
      const num =
        typeof raw === "number"
          ? raw
          : typeof raw === "string"
            ? Number(raw.trim())
            : NaN;
      if (!Number.isInteger(num) || num < 1 || num > 5) {
        return { error: "Choose a rating." };
      }
      return { value: num };
    }
    default:
      return { error: "Enter a valid answer." };
  }
}

function requiredMessage(question: GeneratedQuestion): string {
  switch (question.type) {
    case "single_choice":
    case "dropdown":
      return "Select an option.";
    case "multiple_choice":
      return "Select at least one option.";
    case "yes_no":
      return "Choose yes or no.";
    case "date":
      return "Choose a date.";
    case "rating":
      return "Choose a rating.";
    default:
      return "This field is required.";
  }
}

export function formatAnswerForDisplay(
  question: GeneratedQuestion,
  value: AnswerValue | undefined,
): string {
  if (isEmpty(value)) return "—";
  if (question.type === "yes_no") {
    return value === true || value === "Yes" ? "Yes" : "No";
  }
  if (Array.isArray(value)) {
    return value.join(", ");
  }
  if (question.type === "date" && typeof value === "string") {
    const date = new Date(`${value}T00:00:00`);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  }
  return asString(value);
}
