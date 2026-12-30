import { spyOn } from "bun:test";
import { dashboard, notFoundError } from "../fixtures/api-responses";

// Only octocat/hello-world exists. Responses are held until `ready` resolves.
export function mockApi(ready: Promise<void> = Promise.resolve()) {
  const fakeFetch = async (
    input: string | URL | Request,
  ): Promise<Response> => {
    const url = new URL(
      input instanceof Request ? input.url : input,
      window.location.href,
    );

    await ready;

    return url.pathname === "/api/octocat/hello-world"
      ? Response.json(dashboard)
      : Response.json(notFoundError, { status: 404 });
  };

  return spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fakeFetch, { preconnect() {} }),
  );
}
