import { ExplainedError, ExplainOptions } from "./types";
import { ERROR_PATTERNS } from "./patterns";

function toErrorString(input: string | Error | unknown): string {
  if (typeof input === "string") return input;
  if (input instanceof Error) return input.message;
  if (
    input !== null &&
    typeof input === "object" &&
    "message" in (input as object)
  ) {
    return String((input as { message: unknown }).message);
  }
  return String(input);
}

export function explain(
  error: string | Error | unknown,
  options: ExplainOptions = {}
): ExplainedError {
  const raw = toErrorString(error).trim();
  const lower = raw.toLowerCase();

  for (const ep of ERROR_PATTERNS) {
    const match = lower.match(ep.pattern) ?? raw.match(ep.pattern);
    if (match) {
      const result: ExplainedError = {
        original: raw,
        reason: ep.getReason(match, raw),
        suggestion: ep.getSuggestion(match, raw),
        category: ep.category,
        severity: ep.severity,
      };

      if (options.includeCauses) {
        result.commonCauses = ep.commonCauses;
      }

      if (options.includeDocs && ep.docs) {
        result.docs = ep.docs;
      }

      return result;
    }
  }

  return {
    original: raw,
    reason:
      "This error could not be automatically recognised. Review the full stack trace for more context.",
    suggestion:
      "Search the error message on MDN (https://developer.mozilla.org) or Stack Overflow for specific guidance.",
    category: "UnknownError",
    severity: "medium",
    ...(options.includeCauses
      ? { commonCauses: ["Unknown — inspect the full stack trace"] }
      : {}),
  };
}

export function explainAll(
  errors: Array<string | Error | unknown>,
  options: ExplainOptions = {}
): ExplainedError[] {
  return errors.map((e) => explain(e, options));
}

export function quickExplain(
  error: string | Error | unknown
): Pick<ExplainedError, "reason" | "suggestion"> {
  const { reason, suggestion } = explain(error);
  return { reason, suggestion };
}
