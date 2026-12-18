import { type ChildProcess, spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { createInterface } from "node:readline";

const SERVER_ROOT_DIR = resolve(import.meta.dirname, "../..");
const SERVER_ENTRY_POINT = resolve(SERVER_ROOT_DIR, "src/index.ts");
const STARTUP_TIMEOUT_MS = 5000;
const LOG_WAIT_TIMEOUT_MS = 1000;
const FORCE_KILL_DELAY_MS = 1000;
const LISTENING_PATTERN = /listening/i;

export type ServerEnvOverrides = Readonly<Record<string, string | undefined>>;

export interface ServerStartupResult {
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly stderr: string;
  readonly startedListening: boolean;
  readonly timedOut: boolean;
}

export interface RunningServer {
  readonly baseUrl: string;
  waitForLogLines(expectedCount: number, timeoutMs?: number): Promise<string[]>;
  getStderr(): string;
  stop(): Promise<void>;
}

function hasExited(child: ChildProcess): boolean {
  return child.exitCode !== null || child.signalCode !== null;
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

function createServerEnv(port: number, overrides: ServerEnvOverrides): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, PORT: String(port) };

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete env[key];
    } else {
      env[key] = value;
    }
  }

  return env;
}

function createProcessStopper(child: ChildProcess): () => Promise<void> {
  const closed = new Promise<void>((resolveClose) => {
    child.once("close", () => {
      resolveClose();
    });
  });

  let stopPromise: Promise<void> | undefined;

  return () => {
    if (stopPromise) {
      return stopPromise;
    }

    if (hasExited(child)) {
      return Promise.resolve();
    }

    stopPromise = new Promise<void>((resolveStop) => {
      child.kill("SIGTERM");
      const forceKillTimer = setTimeout(() => {
        if (!hasExited(child)) {
          child.kill("SIGKILL");
        }
      }, FORCE_KILL_DELAY_MS);

      void closed.finally(() => {
        clearTimeout(forceKillTimer);
        resolveStop();
      });
    });

    return stopPromise;
  };
}

async function launchServerProcess(envOverrides: ServerEnvOverrides) {
  const port = await reserveAvailablePort();
  const child = spawn(process.execPath, [SERVER_ENTRY_POINT], {
    cwd: SERVER_ROOT_DIR,
    env: createServerEnv(port, envOverrides),
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");

  let stderr = "";
  child.stderr.on("data", (chunk: string) => {
    stderr += chunk;
  });

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    child,
    stdoutLines: createInterface({ input: child.stdout }),
    getStderr: () => stderr,
    stop: createProcessStopper(child),
  };
}

export async function runServerStartup(
  envOverrides: ServerEnvOverrides = {},
): Promise<ServerStartupResult> {
  const { child, stdoutLines, getStderr, stop } = await launchServerProcess(envOverrides);

  return new Promise((resolveResult, reject) => {
    let startedListening = false;
    let timedOut = false;

    const startupTimer = setTimeout(() => {
      timedOut = true;
      void stop();
    }, STARTUP_TIMEOUT_MS);

    stdoutLines.on("line", (line) => {
      if (LISTENING_PATTERN.test(line)) {
        startedListening = true;
        void stop();
      }
    });

    child.once("error", (error) => {
      clearTimeout(startupTimer);
      stdoutLines.close();
      reject(error);
    });

    child.once("close", (exitCode, signal) => {
      clearTimeout(startupTimer);
      stdoutLines.close();
      resolveResult({
        exitCode,
        signal,
        stderr: getStderr(),
        startedListening,
        timedOut,
      });
    });
  });
}

export async function startServer(envOverrides: ServerEnvOverrides = {}): Promise<RunningServer> {
  const { baseUrl, child, stdoutLines, getStderr, stop } = await launchServerProcess(envOverrides);

  return new Promise((resolveServer, rejectServer) => {
    let startedListening = false;
    let settledStartup = false;
    const requestLogLines: string[] = [];
    const logWaiters = new Set<() => void>();

    const notifyLogWaiters = (): void => {
      for (const notify of logWaiters) {
        notify();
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
          if (requestLogLines.length >= expectedCount || hasExited(child)) {
            finish();
          }
        };

        const timer = setTimeout(finish, timeoutMs);
        logWaiters.add(onUpdate);
      });
    };

    const runningServer: RunningServer = { baseUrl, waitForLogLines, getStderr, stop };

    const settleStartup = (finish: () => void): void => {
      if (settledStartup) {
        return;
      }
      settledStartup = true;
      clearTimeout(startupTimer);
      finish();
    };

    const startupTimer = setTimeout(() => {
      settleStartup(() => {
        void stop().finally(() => {
          rejectServer(new Error(`Server did not start listening within ${STARTUP_TIMEOUT_MS}ms`));
        });
      });
    }, STARTUP_TIMEOUT_MS);

    stdoutLines.on("line", (line) => {
      if (!startedListening) {
        if (LISTENING_PATTERN.test(line)) {
          startedListening = true;
          settleStartup(() => resolveServer(runningServer));
        }
        return;
      }

      requestLogLines.push(line);
      notifyLogWaiters();
    });

    child.once("error", (error) => {
      stdoutLines.close();
      settleStartup(() => rejectServer(error));
    });

    child.once("close", (exitCode, signal) => {
      stdoutLines.close();
      notifyLogWaiters();
      settleStartup(() => {
        rejectServer(
          new Error(
            `Server exited before listening (code=${String(exitCode)}, signal=${String(signal)}): ${getStderr()}`,
          ),
        );
      });
    });
  });
}
