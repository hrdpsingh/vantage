import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SERVER_ROOT_DIR = resolve(import.meta.dirname, "../..");
const SERVER_ENTRY_POINT = resolve(SERVER_ROOT_DIR, "src/index.ts");
const STARTUP_TIMEOUT_MS = 5000;
const FORCE_KILL_DELAY_MS = 1000;
const LISTENING_PATTERN = /listening/i;

interface InvalidCorsOriginCase {
  readonly label: string;
  readonly value: string | undefined;
  readonly reasonPattern: RegExp;
}

interface ServerStartupResult {
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly startedListening: boolean;
  readonly timedOut: boolean;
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

function createServerEnv(port: number, corsOrigin: string | undefined): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PORT: String(port),
  };

  if (corsOrigin === undefined) {
    delete env.CORS_ORIGIN;
  } else {
    env.CORS_ORIGIN = corsOrigin;
  }

  return env;
}

async function startServerProcess(corsOrigin: string | undefined): Promise<ServerStartupResult> {
  const port = await reserveAvailablePort();

  return new Promise((resolveResult, reject) => {
    const child = spawn(process.execPath, [SERVER_ENTRY_POINT], {
      cwd: SERVER_ROOT_DIR,
      env: createServerEnv(port, corsOrigin),
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let startedListening = false;
    let timedOut = false;
    let terminating = false;
    let forceKillTimer: ReturnType<typeof setTimeout> | undefined;

    const terminateChild = (): void => {
      if (terminating) {
        return;
      }
      terminating = true;
      child.kill("SIGTERM");
      forceKillTimer = setTimeout(() => {
        child.kill("SIGKILL");
      }, FORCE_KILL_DELAY_MS);
    };

    const startupTimer = setTimeout(() => {
      timedOut = true;
      terminateChild();
    }, STARTUP_TIMEOUT_MS);

    const clearTimers = (): void => {
      clearTimeout(startupTimer);
      if (forceKillTimer !== undefined) {
        clearTimeout(forceKillTimer);
      }
    };

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");

    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
      if (LISTENING_PATTERN.test(stdout)) {
        startedListening = true;
        terminateChild();
      }
    });

    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });

    child.once("error", (error) => {
      clearTimers();
      reject(error);
    });

    child.once("close", (exitCode, signal) => {
      clearTimers();
      resolveResult({
        exitCode,
        signal,
        stdout,
        stderr,
        startedListening,
        timedOut,
      });
    });
  });
}

describe("Server startup CORS configuration", () => {
  it.each(INVALID_CORS_ORIGIN_CASES)(
    "fails to start with a non-zero exit code and states the reason on stderr when CORS_ORIGIN is $label",
    async ({ value, reasonPattern }) => {
      const result = await startServerProcess(value);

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
