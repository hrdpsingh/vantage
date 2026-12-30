import { join } from "node:path";

// Only the given variables are set, so none leak in from .env files or the
// shell.
export function spawnServer(env: Record<string, string>, timeout?: number) {
  return Bun.spawn([process.execPath, "--no-env-file", "source/server.ts"], {
    cwd: join(import.meta.dir, "../.."),
    env,
    stdout: "ignore",
    stderr: "pipe",
    timeout,
  });
}

export async function startServer(
  env: Record<string, string>,
): Promise<{ exitCode: number | null; errorOutput: string }> {
  // A server that does not abort is killed after the timeout.
  const server = spawnServer(env, 2000);

  const errorOutput = await new Response(server.stderr).text();
  await server.exited;

  return { exitCode: server.exitCode, errorOutput };
}
