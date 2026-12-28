import { describe, expect, test } from "bun:test";
import { loadHomePage, startServer } from "../utilities/server";

const API_URL = "https://api.example";

describe("abort startup", () => {
  test("missing API_URL", async () => {
    const { exitCode, errorOutput } = await startServer({ PORT: "0" });

    expect(errorOutput).toContain("API_URL");
    expect(exitCode).toBeGreaterThan(0);
  });

  test("missing PORT", async () => {
    const { exitCode, errorOutput } = await startServer({ API_URL });

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });
});

describe("requests", () => {
  // The browser calls the API directly, so the address must reach the client.
  test("reference API_URL", async () => {
    expect(await loadHomePage({ API_URL })).toContain(API_URL);
  });
});
