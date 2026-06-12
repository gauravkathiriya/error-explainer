import { ErrorCategory } from "./types";

export interface ErrorPattern {
  pattern: RegExp;
  category: ErrorCategory;
  severity: "low" | "medium" | "high";
  getReason: (match: RegExpMatchArray, raw: string) => string;
  getSuggestion: (match: RegExpMatchArray, raw: string) => string;
  commonCauses: string[];
  docs?: string;
}

export const ERROR_PATTERNS: ErrorPattern[] = [
  {
    pattern:
      /cannot read propert(?:y|ies) (?:of undefined)?(?:'(.+)'|\(reading '(.+)'\))?/i,
    category: "TypeError",
    severity: "high",
    getReason: (match) => {
      const prop = match[1] || match[2];
      return prop
        ? `You are trying to access the property \`${prop}\` on a value that is \`undefined\`.`
        : "You are trying to access a property on a value that is `undefined`.";
    },
    getSuggestion: (match) => {
      const prop = match[1] || match[2];
      return prop
        ? `Add a null-check before accessing the property: \`if (value) { value.${prop} }\` or use optional chaining: \`value?.${prop}\`.`
        : "Add a null-check or use optional chaining (`?.`) before accessing nested properties.";
    },
    commonCauses: [
      "An API response returned `null` or `undefined` unexpectedly",
      "A variable was used before being assigned",
      "An async function result was not awaited",
      "Array index is out of bounds, returning `undefined`",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Cant_access_property",
  },
  {
    pattern: /cannot read propert(?:y|ies) of null/i,
    category: "TypeError",
    severity: "high",
    getReason: () =>
      "You are trying to access a property on a value that is `null`.",
    getSuggestion: () =>
      "Check if the value is `null` before accessing its properties. Use optional chaining: `value?.property`.",
    commonCauses: [
      "`document.getElementById()` returned null (element not found in DOM)",
      "A database query returned no results",
      "Variable was explicitly set to `null`",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Cant_access_property",
  },

  {
    pattern: /(\w+) is not defined/i,
    category: "ReferenceError",
    severity: "high",
    getReason: (match) =>
      `The variable or function \`${match[1]}\` has not been declared anywhere in the current scope.`,
    getSuggestion: (match) =>
      `Declare \`${match[1]}\` before using it, check for typos in the name, or make sure the file/module that exports it is imported correctly.`,
    commonCauses: [
      "Missing `import` or `require` statement",
      "Typo in variable or function name",
      "Variable declared inside a block and used outside",
      "Script load order issue (browser environment)",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_defined",
  },

  {
    pattern: /(?:(\S+) is not a function|is not a function)/i,
    category: "TypeError",
    severity: "high",
    getReason: (match) =>
      match[1]
        ? `\`${match[1]}\` is being called as a function, but it is not one (it may be \`undefined\`, a number, or an object).`
        : "You are trying to call something as a function that is not a function.",
    getSuggestion: (match) =>
      `Use \`typeof ${match[1] ?? "value"}\` to inspect what it actually is, ensure you're importing the right export, and verify the method name is spelled correctly.`,
    commonCauses: [
      "Calling a property that doesn't exist on an object",
      "Named export used where a default export was expected (or vice versa)",
      "Overwriting a built-in method (e.g., `array.map = ...`)",
      "Missing parentheses when invoking a factory function",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_a_function",
  },

  {
    pattern: /unexpected token '?(.+?)'?/i,
    category: "SyntaxError",
    severity: "medium",
    getReason: (match) =>
      `The JavaScript parser encountered \`${match[1]}\` where it wasn't expected, indicating a syntax mistake nearby.`,
    getSuggestion: () =>
      "Check for missing commas, brackets, or parentheses near the indicated line. Linters like ESLint can pinpoint these quickly.",
    commonCauses: [
      "Missing or extra comma in an object/array literal",
      "Unclosed bracket, brace, or parenthesis",
      "Using reserved keywords as variable names",
      "JSON with trailing commas parsed by a strict parser",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Unexpected_token",
  },

  {
    pattern: /unexpected end of (?:input|json)/i,
    category: "SyntaxError",
    severity: "medium",
    getReason: () =>
      "The code or JSON string ended before the parser expected — usually an unclosed bracket or brace.",
    getSuggestion: () =>
      "Count your opening and closing brackets `{}` and `[]`. Use a formatter like Prettier to auto-fix structure.",
    commonCauses: [
      "Missing closing `}` or `]`",
      "Incomplete `JSON.parse()` input (empty string or truncated response)",
      "Template literal not closed with a backtick",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Unexpected_end_of_input",
  },

  {
    pattern: /maximum call stack size exceeded/i,
    category: "RangeError",
    severity: "high",
    getReason: () =>
      "A function is calling itself (directly or indirectly) without a proper base case, causing infinite recursion.",
    getSuggestion: () =>
      "Add a base/termination condition to your recursive function so it stops calling itself. Consider rewriting with iteration if recursion depth is large.",
    commonCauses: [
      "Recursive function missing a base case",
      "Two functions calling each other in a cycle",
      "Event listener accidentally re-triggering itself",
      "Vue/React state update inside a render/watch causing a loop",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion",
  },

  {
    pattern: /unhandled promise rejection|unhandledrejection/i,
    category: "PromiseError",
    severity: "high",
    getReason: () =>
      "A Promise was rejected but no `.catch()` handler or `try/catch` block was present to handle the error.",
    getSuggestion: () =>
      "Add `.catch(err => ...)` to promise chains, or wrap `await` calls in `try { } catch(err) { }` blocks.",
    commonCauses: [
      "Missing `.catch()` on a fetch/axios call",
      "`async` function throwing without a surrounding `try/catch`",
      "Promise.all() where one promise rejected silently",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event",
  },

  {
    pattern: /failed to fetch|network request failed|net::err_/i,
    category: "NetworkError",
    severity: "medium",
    getReason: () =>
      "A network request could not be completed — the server may be unreachable, the URL may be wrong, or CORS may be blocking the request.",
    getSuggestion: () =>
      "Check the request URL for typos, verify the server is running, inspect the browser's Network tab for CORS errors, and confirm the API endpoint exists.",
    commonCauses: [
      "Wrong API base URL or missing environment variable",
      "CORS policy blocking the request from the browser",
      "Server is down or not started",
      "No internet connection",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API",
  },

  {
    pattern: /cannot find module ['"]?([^'"]+)['"]?|module not found[:\s]+['"]?([^'"]+)['"]?/i,
    category: "ModuleError",
    severity: "medium",
    getReason: (match) => {
      const mod = match[1] || match[2];
      return mod
        ? `The module \`${mod}\` could not be found in your project or \`node_modules\`.`
        : "A required module could not be found.";
    },
    getSuggestion: (match) => {
      const mod = match[1] || match[2] || "the module";
      const isRelative = mod.startsWith(".");
      return isRelative
        ? `Check the file path — make sure \`${mod}\` exists relative to the current file and the extension is correct.`
        : `Run \`npm install ${mod}\` to install it, or check for a typo in the import statement.`;
    },
    commonCauses: [
      "Package not installed (`npm install` not run)",
      "Typo in the import path or package name",
      "Relative path is incorrect (wrong `../` depth)",
      "Package exists in devDependencies but not in production build",
    ],
    docs: "https://nodejs.org/api/modules.html",
  },

  {
    pattern: /assignment to constant variable/i,
    category: "TypeError",
    severity: "low",
    getReason: () =>
      "You are trying to reassign a variable declared with `const`, which is not allowed.",
    getSuggestion: () =>
      "Change `const` to `let` if the value needs to change, or assign the new value to a new variable.",
    commonCauses: [
      "Accidentally using `const` instead of `let` for a counter or accumulator",
      "Trying to reassign a loop variable declared with `const`",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Invalid_const_assignment",
  },

  {
    pattern: /(?:undefined|null) is not iterable/i,
    category: "TypeError",
    severity: "medium",
    getReason: () =>
      "You are trying to iterate (e.g., with `for...of`, spread `...`, or destructuring) over a value that is `undefined` or `null`.",
    getSuggestion: () =>
      "Ensure the value is an array or iterable before looping. Use a fallback: `for (const x of value ?? [])` or check `Array.isArray(value)` first.",
    commonCauses: [
      "Destructuring an API response that returned `undefined`",
      "Using spread `...` on a non-array value",
      "`Object.entries()` / `Object.keys()` called on `undefined`",
    ],
    docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/is_not_iterable",
  },
];
