import { describe, expect, test } from "bun:test";
import { startServer } from "../utilities/server";

describe("abort startup on missing", () => {
  test("PORT", async () => {
    const { exitCode, errorOutput } = await startServer({});

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });
});
