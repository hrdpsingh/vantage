import { spyOn } from "bun:test";
import type { ErrorResponse } from "../../../shared/types/error";
import type { RepositoryDashboard } from "../../../shared/types/repository";

export const dashboard: RepositoryDashboard = {
  overview: {
    fullName: "octocat/hello-world",
    description: "My first repository",
    stars: 80,
    forks: 9,
    openIssues: 2,
    language: "TypeScript",
    pushedAt: "2026-01-15T12:00:00Z",
  },
  health: {
    healthPercentage: 66,
    hasReadme: true,
    hasLicense: true,
    hasContributing: false,
  },
  languages: [
    { name: "TypeScript", percentage: 75 },
    { name: "CSS", percentage: 20 },
    { name: "HTML", percentage: 5 },
  ],
  contributors: [
    {
      username: "monalisa",
      avatarUrl: "https://avatars.githubusercontent.com/u/1",
      profileUrl: "https://github.com/monalisa",
      contributions: 120,
    },
    {
      username: "hubot",
      avatarUrl: "https://avatars.githubusercontent.com/u/2",
      profileUrl: "https://github.com/hubot",
      contributions: 45,
    },
  ],
  // Every count is unique, and none can be mistaken for an hour.
  hourlyCommits: Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour) => 100 + day * 24 + hour),
  ),
  weeklyCommits: [
    { weekStart: "2025-12-28", commits: 37 },
    { weekStart: "2026-01-04", commits: 52 },
    { weekStart: "2026-01-11", commits: 41 },
  ],
};

// Only octocat/hello-world exists. Responses are held until `ready` resolves.
export function mockApi(ready: Promise<void> = Promise.resolve()) {
  const fakeFetch = async (
    input: string | URL | Request,
  ): Promise<Response> => {
    const url = new URL(
      input instanceof Request ? input.url : input,
      window.location.href,
    );
    const error: ErrorResponse = { message: "Not Found" };

    await ready;

    return url.pathname === "/api/octocat/hello-world"
      ? Response.json(dashboard)
      : Response.json(error, { status: 404 });
  };

  return spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fakeFetch, { preconnect() {} }),
  );
}
