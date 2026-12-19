import { describe, it } from "vitest";
import {
  createGitHubRepositoryCommitActivityFixture,
  createRepositoryCommitActivityFixture,
  toUnixSeconds,
} from "../fixtures/repository-commits.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryJson,
  mockGitHubRepositoryNoContent,
} from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

describe(scenarios["5"], () => {
  it("returns weekly commit counts over the previous year when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryJson(
      "octocat/hello-world",
      GITHUB_REPOSITORY_PATHS.commitActivity,
      createGitHubRepositoryCommitActivityFixture(),
    );

    const response = await getRepositoryEndpoint("/octocat/hello-world/commits/activity");

    expectOkJsonResponse(response, createRepositoryCommitActivityFixture());
  });

  it("returns weekly commit counts sorted chronologically by week", async () => {
    mockGitHubRepositoryJson("octocat/unordered-repo", GITHUB_REPOSITORY_PATHS.commitActivity, [
      {
        days: [2, 1, 0, 1, 0, 0, 0],
        total: 4,
        week: toUnixSeconds(Date.UTC(2026, 11, 13)),
      },
      {
        days: [0, 0, 0, 0, 0, 0, 0],
        total: 0,
        week: toUnixSeconds(Date.UTC(2026, 10, 29)),
      },
      {
        days: [0, 2, 3, 0, 1, 1, 0],
        total: 7,
        week: toUnixSeconds(Date.UTC(2026, 11, 6)),
      },
    ]);

    const response = await getRepositoryEndpoint("/octocat/unordered-repo/commits/activity");

    expectOkJsonResponse(response, {
      totalCommits: 11,
      weeks: [
        { week: "2026-11-29T00:00:00.000Z", commits: 0 },
        { week: "2026-12-06T00:00:00.000Z", commits: 7 },
        { week: "2026-12-13T00:00:00.000Z", commits: 4 },
      ],
    });
  });

  it("returns an empty weekly commit activity when a repository has no commits", async () => {
    mockGitHubRepositoryNoContent("octocat/empty-repo", GITHUB_REPOSITORY_PATHS.commitActivity);

    const response = await getRepositoryEndpoint("/octocat/empty-repo/commits/activity");

    expectOkJsonResponse(response, createRepositoryCommitActivityFixture([]));
  });
});
