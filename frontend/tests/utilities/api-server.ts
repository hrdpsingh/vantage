import type { ErrorResponse } from "../../../shared/types/error";
import { overview } from "./api-mock";

export const notFoundError: ErrorResponse = { message: "Not Found" };

// Only the overview of octocat/hello-world exists. The path of every request is
// recorded.
export function startApiServer() {
  const requestedPaths: string[] = [];

  const server = Bun.serve({
    port: 0,
    fetch(request) {
      const { pathname } = new URL(request.url);
      requestedPaths.push(pathname);

      return pathname === "/octocat/hello-world"
        ? Response.json(overview)
        : Response.json(notFoundError, { status: 404 });
    },
  });

  return {
    url: `http://localhost:${server.port}`,
    requestedPaths,
    stop: () => server.stop(true),
  };
}
