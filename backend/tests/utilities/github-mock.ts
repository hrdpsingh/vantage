import { spyOn } from "bun:test";
import {
  githubCommunityProfile,
  githubContributors,
  githubLanguages,
  githubRepository,
} from "../fixtures/github-responses";

const responses: Record<string, object> = {
  "/repos/octocat/hello-world": githubRepository,
  "/repos/octocat/hello-world/community/profile": githubCommunityProfile,
  "/repos/octocat/hello-world/languages": githubLanguages,
  "/repos/octocat/hello-world/contributors": githubContributors,
};

export function mockGitHub(): void {
  const fakeFetch = (input: string | URL | Request): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input);
    let body =
      url.origin === "https://api.github.com"
        ? responses[url.pathname]
        : undefined;

    // GitHub returns lists in pages, 30 items by default.
    if (Array.isArray(body)) {
      body = body.slice(0, Number(url.searchParams.get("per_page") ?? 30));
    }

    const response = body
      ? Response.json(body)
      : Response.json({ message: "Not Found" }, { status: 404 });

    return Promise.resolve(response);
  };

  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fakeFetch, { preconnect() {} }),
  );
}
