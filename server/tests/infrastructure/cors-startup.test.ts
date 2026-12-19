import { describe, expect, it } from "vitest";
import { runServerStartup } from "../helpers/server.ts";
import scenarios from "../scenarios.json" with { type: "json" };

interface InvalidCorsOriginCase {
  readonly label: string;
  readonly value: string | undefined;
  readonly reasonPattern: RegExp;
}

const INVALID_CORS_ORIGIN_CASES: readonly InvalidCorsOriginCase[] = [
  {
    label: "missing",
    value: undefined,
    reasonPattern: /\b(missing|not set|unset|required|must be set|undefined|empty|blank)\b/i,
  },
  {
    label: "empty",
    value: "",
    reasonPattern: /\b(empty|blank|missing|not set|required|non-empty)\b/i,
  },
  {
    label: "whitespace-only",
    value: "   \t  ",
    reasonPattern: /\b(empty|blank|whitespace|missing|not set|required|non-empty)\b/i,
  },
];

describe(scenarios["11"], () => {
  it.each(INVALID_CORS_ORIGIN_CASES)(
    "fails to start with a non-zero exit code and states the reason on stderr when CORS_ORIGIN is $label",
    async ({ value, reasonPattern }) => {
      const result = await runServerStartup({ CORS_ORIGIN: value });

      expect(result.timedOut).toBe(false);
      expect(result.startedListening).toBe(false);
      expect(result.signal).toBeNull();
      expect(result.exitCode).toBeTypeOf("number");
      expect(result.exitCode).not.toBe(0);
      expect(result.stderr).toContain("CORS_ORIGIN");
      expect(result.stderr).toMatch(reasonPattern);
    },
  );
});
