import { join } from "node:path";

const STARTUP_TIMEOUT = 4000;

async function findFreePort(): Promise<number> {
  const server = Bun.serve({ port: 0, fetch: () => new Response() });
  const { port } = server;
  await server.stop(true);

  if (port === undefined) {
    throw new Error("No free port found");
  }

  return port;
}

async function isReachable(url: string): Promise<boolean> {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

export async function startFrontendServer(apiUrl: string) {
  const port = await findFreePort();
  const url = `http://localhost:${port}`;

  const server = Bun.spawn(
    [process.execPath, "--no-env-file", "source/server.ts"],
    {
      cwd: join(import.meta.dir, "../.."),
      env: { PORT: String(port), API_URL: apiUrl },
      stdout: "ignore",
      stderr: "pipe",
    },
  );

  const stop = async () => {
    server.kill();
    await server.exited;
  };

  const deadline = Date.now() + STARTUP_TIMEOUT;

  while (!(await isReachable(url))) {
    if (server.exitCode !== null || Date.now() > deadline) {
      await stop();
      const errorOutput = await new Response(server.stderr).text();
      throw new Error(`Frontend server did not start: ${errorOutput}`);
    }

    await Bun.sleep(50);
  }

  return { url, stop };
}
