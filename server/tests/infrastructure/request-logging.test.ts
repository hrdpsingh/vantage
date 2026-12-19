import { stripVTControlCharacters } from "node:util";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.ts";
import { type RunningServer, startServer } from "../helpers/server.ts";
import scenarios from "../scenarios.json" with { type: "json" };

const ALLOWED_CORS_ORIGIN = "http://localhost:5173";
const ANSI_ESCAPE = "\u001b";
const ANSI_GREEN = 32;
const ANSI_YELLOW = 33;

interface ExpectedMorganDevLog {
  readonly method: string;
  readonly path: string;
  readonly status: number;
  readonly ansiColorCode: number;
  readonly contentLength: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function expectMorganDevLogLine(rawLine: string, expected: ExpectedMorganDevLog): void {
  const coloredStatus = `${ANSI_ESCAPE}[${expected.ansiColorCode}m${expected.status}${ANSI_ESCAPE}[0m`;
  expect(rawLine).toContain(coloredStatus);

  const plainLine = stripVTControlCharacters(rawLine);
  const pattern = new RegExp(
    `^${escapeRegExp(expected.method)} ${escapeRegExp(expected.path)} ${expected.status} \\d+\\.\\d+ ms - ${escapeRegExp(expected.contentLength)}$`,
  );
  expect(plainLine).toMatch(pattern);
}

async function withRunningServer(run: (server: RunningServer) => Promise<void>): Promise<void> {
  const server = await startServer({
    CORS_ORIGIN: ALLOWED_CORS_ORIGIN,
    NODE_ENV: undefined,
    NO_COLOR: undefined,
  });

  try {
    await run(server);
  } finally {
    await server.stop();
  }
}

describe(scenarios["2"], () => {
  it("logs 2xx requests to stdout in Morgan dev format with green status coloring when the server is started", async () => {
    await withRunningServer(async (server) => {
      const path = "/octocat/hello-world/overview";
      const response = await request(server.baseUrl)
        .options(path)
        .set("Origin", ALLOWED_CORS_ORIGIN);

      expect(response.status).toBe(204);

      const logLines = await server.waitForLogLines(1);

      expect(server.getStderr()).toBe("");
      expect(logLines).toHaveLength(1);
      expectMorganDevLogLine(logLines[0], {
        method: "OPTIONS",
        path,
        status: 204,
        ansiColorCode: ANSI_GREEN,
        contentLength: response.headers["content-length"] ?? "-",
      });
    });
  });

  it("logs 4xx requests to stdout in Morgan dev format with yellow status coloring when the server is started", async () => {
    await withRunningServer(async (server) => {
      const invalidParamsPath = "/%2e/hello-world/overview";
      const badRequestResponse = await request(server.baseUrl).get(invalidParamsPath);

      const unknownRoutePath = "/nonexistent-path?foo=bar";
      const notFoundResponse = await request(server.baseUrl).get(unknownRoutePath);

      expect(badRequestResponse.status).toBe(400);
      expect(notFoundResponse.status).toBe(404);

      const logLines = await server.waitForLogLines(2);

      expect(server.getStderr()).toBe("");
      expect(logLines).toHaveLength(2);
      expectMorganDevLogLine(logLines[0], {
        method: "GET",
        path: invalidParamsPath,
        status: 400,
        ansiColorCode: ANSI_YELLOW,
        contentLength: badRequestResponse.headers["content-length"] ?? "-",
      });
      expectMorganDevLogLine(logLines[1], {
        method: "GET",
        path: unknownRoutePath,
        status: 404,
        ansiColorCode: ANSI_YELLOW,
        contentLength: notFoundResponse.headers["content-length"] ?? "-",
      });
    });
  });

  it("does not write request logs to stdout by default when using createApp directly", async () => {
    const stdoutWriteSpy = vi.spyOn(process.stdout, "write");

    try {
      const app = createApp();
      const response = await request(app).get("/%2e/hello-world/overview");

      expect(response.status).toBe(400);
      expect(stdoutWriteSpy).not.toHaveBeenCalled();
    } finally {
      stdoutWriteSpy.mockRestore();
    }
  });
});
