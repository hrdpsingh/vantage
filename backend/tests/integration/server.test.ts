import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { REPOSITORY_ROUTES } from "../../../shared/routes/repository";
import { requestRoute } from "../utilities/request";
import { startServer } from "../utilities/server";

const ALLOWED_ORIGIN = "https://allowed.example";

describe("CORS enforcement", () => {
  describe("Access-Control-Allow-Origin", () => {
    const originalOrigin = process.env.CORS_ORIGIN;

    beforeAll(() => {
      process.env.CORS_ORIGIN = ALLOWED_ORIGIN;
    });

    afterAll(() => {
      if (originalOrigin === undefined) {
        delete process.env.CORS_ORIGIN;
      } else {
        process.env.CORS_ORIGIN = originalOrigin;
      }
    });

    async function allowedOriginFor(origin: string): Promise<string | null> {
      const response = await requestRoute(
        REPOSITORY_ROUTES.overview,
        "octocat",
        "hello-world",
        { Origin: origin },
      );

      return response.headers.get("Access-Control-Allow-Origin");
    }

    test("return for allowed domain", async () => {
      expect(await allowedOriginFor(ALLOWED_ORIGIN)).toBe(ALLOWED_ORIGIN);
    });

    test("omit for unlisted domain", async () => {
      // The allowed domain is checked too, so that never sending the header
      // does not pass.
      expect(await allowedOriginFor(ALLOWED_ORIGIN)).toBe(ALLOWED_ORIGIN);
      expect(await allowedOriginFor("https://unlisted.example")).toBeNull();
    });
  });
});

describe("environment variables", () => {
  test("abort startup on missing PORT", async () => {
    const { exitCode, errorOutput } = await startServer({
      CORS_ORIGIN: ALLOWED_ORIGIN,
    });

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });

  test("abort startup on missing CORS_ORIGIN", async () => {
    const { exitCode, errorOutput } = await startServer({ PORT: "0" });

    expect(errorOutput).toContain("CORS_ORIGIN");
    expect(exitCode).toBeGreaterThan(0);
  });
});
