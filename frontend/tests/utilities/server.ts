import { join } from "node:path";

function spawnServer(env: Record<string, string>) {
  // Only the given variables are set, so none leak in from .env files or the
  // shell. A server that is still running is killed after the timeout.
  return Bun.spawn([process.execPath, "--no-env-file", "source/server.ts"], {
    cwd: join(import.meta.dir, "../.."),
    env,
    stdout: "ignore",
    stderr: "pipe",
    timeout: 4000,
  });
}

export async function startServer(
  env: Record<string, string>,
): Promise<{ exitCode: number | null; errorOutput: string }> {
  const server = spawnServer(env);
  const errorOutput = await new Response(server.stderr).text();
  await server.exited;

  return { exitCode: server.exitCode, errorOutput };
}

// Returns the home page's HTML together with the source of its scripts.
export async function loadHomePage(
  env: Record<string, string>,
): Promise<string> {
  const port = await findFreePort();
  const url = `http://localhost:${port}/`;
  const server = spawnServer({ ...env, PORT: String(port) });

  try {
    const html = await fetchWhenReady(url, server);
    const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(
      async ([, source = ""]) =>
        (await Bun.fetch(new URL(source, url).href)).text(),
    );

    return [html, ...(await Promise.all(scripts))].join("\n");
  } finally {
    server.kill();
    await server.exited;
  }
}

async function findFreePort(): Promise<number | undefined> {
  const placeholder = Bun.serve({ port: 0, fetch: () => new Response() });
  const { port } = placeholder;
  await placeholder.stop(true);

  return port;
}

async function fetchWhenReady(
  url: string,
  server: ReturnType<typeof spawnServer>,
): Promise<string> {
  while (server.exitCode === null && server.signalCode === null) {
    try {
      // Bun's own fetch is used, as the DOM environment may replace the global.
      return await (await Bun.fetch(url)).text();
    } catch {
      await Bun.sleep(50);
    }
  }

  throw new Error("Server stopped before responding to requests");
}
