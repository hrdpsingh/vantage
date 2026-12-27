import { spyOn } from "bun:test";
import {
  githubCommunityProfile,
  githubRepository,
} from "../fixtures/github-responses";

const responses: Record<string, object> = {
  "/repos/octocat/hello-world": githubRepository,
  "/repos/octocat/hello-world/community/profile": githubCommunityProfile,
};

export function mockGitHub(): void {
  const fakeFetch = (input: string | URL | Request): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input);
    const body =
      url.origin === "https://api.github.com"
        ? responses[url.pathname]
        : undefined;

    const response = body
      ? Response.json(body)
      : Response.json({ message: "Not Found" }, { status: 404 });

    return Promise.resolve(response);
  };

  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fakeFetch, { preconnect() {} }),
  );
}
