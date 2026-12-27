import { githubResponses } from "../fixtures/github";

export function mockGitHub(input: string | URL | Request): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : input);
  const body =
    url.origin === "https://api.github.com"
      ? githubResponses[url.pathname]
      : undefined;

  return Promise.resolve(
    body
      ? Response.json(body)
      : Response.json({ message: "Not Found" }, { status: 404 }),
  );
}
