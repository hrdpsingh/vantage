import { describe, it } from "vitest";
import {
  createGitHubRepositoryPunchCardFixture,
  createRepositoryCommitFrequencyFixture,
} from "../fixtures/repository-commits.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryJson,
  mockGitHubRepositoryNoContent,
} from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

describe(scenarios["4"], () => {
  it("returns hourly commit frequency grouped into seven daily buckets when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryJson(
      "octocat/hello-world",
      GITHUB_REPOSITORY_PATHS.punchCard,
      createGitHubRepositoryPunchCardFixture(),
    );

    const response = await getRepositoryEndpoint("/octocat/hello-world/commits/frequency");

    expectOkJsonResponse(response, createRepositoryCommitFrequencyFixture());
  });

  it("places commit counts into the matching day and hour buckets regardless of tuple order", async () => {
    mockGitHubRepositoryJson("octocat/unordered-repo", GITHUB_REPOSITORY_PATHS.punchCard, [
      [6, 23, 4],
      [0, 0, 2],
      [3, 12, 7],
    ]);

    const response = await getRepositoryEndpoint("/octocat/unordered-repo/commits/frequency");

    expectOkJsonResponse(
      response,
      createRepositoryCommitFrequencyFixture([
        [0, 0, 2],
        [3, 12, 7],
        [6, 23, 4],
      ]),
    );
  });

  it("returns zeroed hourly commit buckets when a repository has no commits", async () => {
    mockGitHubRepositoryNoContent("octocat/empty-repo", GITHUB_REPOSITORY_PATHS.punchCard);

    const response = await getRepositoryEndpoint("/octocat/empty-repo/commits/frequency");

    expectOkJsonResponse(response, createRepositoryCommitFrequencyFixture([]));
  });
});
