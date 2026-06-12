export type ErrorCategory =
  | "TypeError"
  | "ReferenceError"
  | "SyntaxError"
  | "RangeError"
  | "NetworkError"
  | "PromiseError"
  | "ModuleError"
  | "UnknownError";

export interface ExplainedError {
  original: string;

  reason: string;

  suggestion: string;

  category: ErrorCategory;

  severity: "low" | "medium" | "high";

  commonCauses?: string[];

  docs?: string;
}

export interface ExplainOptions {
  includeCauses?: boolean;

  includeDocs?: boolean;

  language?: "en";
}
