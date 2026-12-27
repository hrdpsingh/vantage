const originalFetch = globalThis.fetch;

export async function request(path: string) {
  const { default: app } = await import("../../source/app");
  const server = Bun.serve({ ...app, port: 0 });

  try {
    const response = await originalFetch(new URL(path, server.url));
    return { status: response.status, body: await response.json() };
  } finally {
    await server.stop(true);
  }
}
