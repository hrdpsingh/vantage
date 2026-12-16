import { describe, it } from "vitest";
import { MILLISECONDS_PER_SECOND } from "../../src/utilities/time.ts";
import {
  createGitHubRepositoryCommitActivityFixture,
  createRepositoryCommitActivityFixture,
} from "../fixtures/repository.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import {
  mockGitHubRepositoryCommitActivity,
  mockGitHubRepositoryCommitActivityEmpty,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/commits/activity", () => {
  it("returns weekly commit counts over the previous year when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryCommitActivity(
      "octocat/hello-world",
      createGitHubRepositoryCommitActivityFixture(),
    );

    const response = await getRepositoryEndpoint("/octocat/hello-world/commits/activity");

    expectOkJsonResponse(response, createRepositoryCommitActivityFixture());
  });

  it("returns weekly commit counts sorted chronologically by week", async () => {
    mockGitHubRepositoryCommitActivity("octocat/unordered-repo", [
      {
        days: [2, 1, 0, 1, 0, 0, 0],
        total: 4,
        week: Date.UTC(2026, 11, 13) / MILLISECONDS_PER_SECOND,
      },
      {
        days: [0, 0, 0, 0, 0, 0, 0],
        total: 0,
        week: Date.UTC(2026, 10, 29) / MILLISECONDS_PER_SECOND,
      },
      {
        days: [0, 2, 3, 0, 1, 1, 0],
        total: 7,
        week: Date.UTC(2026, 11, 6) / MILLISECONDS_PER_SECOND,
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
    mockGitHubRepositoryCommitActivityEmpty("octocat/empty-repo");

    const response = await getRepositoryEndpoint("/octocat/empty-repo/commits/activity");

    expectOkJsonResponse(response, createRepositoryCommitActivityFixture([]));
  });
});
