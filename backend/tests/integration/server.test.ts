import { describe, expect, test } from "bun:test";
import { startServer } from "../utilities/server";

describe("abort startup", () => {
  test("missing PORT", async () => {
    const { exitCode, errorOutput } = await startServer({});

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });
});
