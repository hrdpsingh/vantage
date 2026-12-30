import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { overview } from "../utilities/api-mock";
import { notFoundError, startApiServer } from "../utilities/api-server";
import { startFrontendServer } from "../utilities/frontend-server";
import { startServer } from "../utilities/server";

let api: ReturnType<typeof startApiServer>;
let frontend: Awaited<ReturnType<typeof startFrontendServer>> | undefined;

beforeEach(async () => {
  api = startApiServer();
  frontend = await startFrontendServer(api.url);
});

afterEach(async () => {
  await frontend?.stop();
  frontend = undefined;
  await api.stop();
});

function request(path: string): Promise<Response> {
  return fetch(`${frontend?.url}${path}`);
}

describe("abort startup on missing", () => {
  test("API_URL", async () => {
    const { exitCode, errorOutput } = await startServer({ PORT: "0" });

    expect(errorOutput).toContain("API_URL");
    expect(exitCode).toBeGreaterThan(0);
  });

  test("PORT", async () => {
    const { exitCode, errorOutput } = await startServer({
      API_URL: "http://localhost:4000",
    });

    expect(errorOutput).toContain("PORT");
    expect(exitCode).toBeGreaterThan(0);
  });
});

describe("api proxy", () => {
  test("forward path without API prefix", async () => {
    await request("/api/octocat/hello-world/commits/hourly");

    expect(api.requestedPaths).toEqual(["/octocat/hello-world/commits/hourly"]);
  });

  describe("return from API", () => {
    test("success status and body", async () => {
      const response = await request("/api/octocat/hello-world");

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(overview);
    });

    test("error status and body", async () => {
      const response = await request("/api/octocat/missing");

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(notFoundError);
    });
  });
});
