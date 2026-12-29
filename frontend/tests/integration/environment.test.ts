import { describe, expect, test } from "bun:test";
import { startServer } from "../utilities/server";

describe("abort startup", () => {
  test("missing API_URL", async () => {
    const { exitCode, errorOutput } = await startServer({ PORT: "0" });

    expect(errorOutput).toContain("API_URL");
    expect(exitCode).toBeGreaterThan(0);
  });

  test("missing PORT", async () => {
    const { exitCode, errorOutput } = await startServer({
      API_URL: "http://localhost:4000",
    });

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });
});
