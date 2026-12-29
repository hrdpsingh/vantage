import { join } from "node:path";

export async function startServer(
  env: Record<string, string>,
): Promise<{ exitCode: number | null; errorOutput: string }> {
  // Only the given variables are set, so none leak in from .env files or the
  // shell. A server that does not abort is killed after the timeout.
  const server = Bun.spawn(
    [process.execPath, "--no-env-file", "source/index.html"],
    {
      cwd: join(import.meta.dir, "../.."),
      env,
      stdout: "ignore",
      stderr: "pipe",
      timeout: 2000,
    },
  );

  const errorOutput = await new Response(server.stderr).text();
  await server.exited;

  return { exitCode: server.exitCode, errorOutput };
}
