import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.ts";

const SERVER_ROOT_DIR = resolve(import.meta.dirname, "../..");
const SERVER_ENTRY_POINT = resolve(SERVER_ROOT_DIR, "src/index.ts");
const ALLOWED_CORS_ORIGIN = "http://localhost:5173";
const STARTUP_TIMEOUT_MS = 5000;
const LOG_WAIT_TIMEOUT_MS = 1000;
const FORCE_KILL_DELAY_MS = 1000;
const LISTENING_PATTERN = /listening/i;
const ANSI_ESCAPE = "\u001b";
const ANSI_GREEN = 32;
const ANSI_YELLOW = 33;

interface RunningServer {
  readonly baseUrl: string;
  waitForLogLines(expectedCount: number, timeoutMs?: number): Promise<string[]>;
  getStderr(): string;
  stop(): Promise<void>;
}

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

function reserveAvailablePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const probe = createServer();
    probe.unref();
    probe.once("error", reject);
    probe.listen(0, () => {
      const address = probe.address();

      if (!address || typeof address === "string") {
        probe.close(() => {
          reject(new Error("Failed to allocate an ephemeral port"));
        });
        return;
      }

      const { port } = address;
      probe.close((closeError) => {
        if (closeError) {
          reject(closeError);
          return;
        }
        resolvePort(port);
      });
    });
  });
}

function createServerEnv(port: number): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PORT: String(port),
    CORS_ORIGIN: ALLOWED_CORS_ORIGIN,
  };

  delete env.NODE_ENV;
  delete env.NO_COLOR;

  return env;
}

async function startServer(): Promise<RunningServer> {
  const port = await reserveAvailablePort();

  return new Promise((resolveServer, rejectServer) => {
    const child = spawn(process.execPath, [SERVER_ENTRY_POINT], {
      cwd: SERVER_ROOT_DIR,
      env: createServerEnv(port),
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdoutRemainder = "";
    let stderr = "";
    let startedListening = false;
    let settledStartup = false;
    const requestLogLines: string[] = [];
    const logWaiters = new Set<() => void>();

    const notifyLogWaiters = (): void => {
      for (const notify of logWaiters) {
        notify();
      }
    };

    const closePromise = new Promise<void>((resolveClose) => {
      child.once("close", () => {
        notifyLogWaiters();
        resolveClose();
      });
    });

    const stop = async (): Promise<void> => {
      if (child.exitCode !== null || child.signalCode !== null) {
        return;
      }

      child.kill("SIGTERM");
      const forceKillTimer = setTimeout(() => {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill("SIGKILL");
        }
      }, FORCE_KILL_DELAY_MS);

      try {
        await closePromise;
      } finally {
        clearTimeout(forceKillTimer);
      }
    };

    const waitForLogLines = (
      expectedCount: number,
      timeoutMs = LOG_WAIT_TIMEOUT_MS,
    ): Promise<string[]> => {
      if (requestLogLines.length >= expectedCount) {
        return Promise.resolve([...requestLogLines]);
      }

      return new Promise((resolveLines) => {
        const finish = (): void => {
          clearTimeout(timer);
          logWaiters.delete(onUpdate);
          resolveLines([...requestLogLines]);
        };

        const onUpdate = (): void => {
          if (
            requestLogLines.length >= expectedCount ||
            child.exitCode !== null ||
            child.signalCode !== null
          ) {
            finish();
          }
        };

        const timer = setTimeout(finish, timeoutMs);
        logWaiters.add(onUpdate);
      });
    };

    const runningServer: RunningServer = {
      baseUrl: `http://127.0.0.1:${port}`,
      waitForLogLines,
      getStderr: () => stderr,
      stop,
    };

    const startupTimer = setTimeout(() => {
      if (settledStartup) {
        return;
      }
      settledStartup = true;
      void stop().finally(() => {
        rejectServer(new Error(`Server did not start listening within ${STARTUP_TIMEOUT_MS}ms`));
      });
    }, STARTUP_TIMEOUT_MS);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");

    child.stdout.on("data", (chunk: string) => {
      stdoutRemainder += chunk;
      const parts = stdoutRemainder.split("\n");
      stdoutRemainder = parts.pop() ?? "";

      for (const rawLine of parts) {
        const line = rawLine.replace(/\r$/, "");
        if (!startedListening) {
          if (LISTENING_PATTERN.test(line)) {
            startedListening = true;
            if (!settledStartup) {
              settledStartup = true;
              clearTimeout(startupTimer);
              resolveServer(runningServer);
            }
          }
          continue;
        }

        requestLogLines.push(line);
        notifyLogWaiters();
      }
    });

    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });

    child.once("error", (error) => {
      if (settledStartup) {
        return;
      }
      settledStartup = true;
      clearTimeout(startupTimer);
      rejectServer(error);
    });

    child.once("close", (exitCode, signal) => {
      if (settledStartup) {
        return;
      }
      settledStartup = true;
      clearTimeout(startupTimer);
      rejectServer(
        new Error(
          `Server exited before listening (code=${String(exitCode)}, signal=${String(signal)}): ${stderr}`,
        ),
      );
    });
  });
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

describe("Server request logging", () => {
  it("logs 2xx requests to stdout in Morgan dev format with green status coloring when the server is started", async () => {
    const server = await startServer();

    try {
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
    } finally {
      await server.stop();
    }
  });

  it("logs 4xx requests to stdout in Morgan dev format with yellow status coloring when the server is started", async () => {
    const server = await startServer();

    try {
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
    } finally {
      await server.stop();
    }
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
