import { describe, it } from "vitest";
import {
  createGitHubRepositoryPunchCardFixture,
  createRepositoryCommitFrequencyFixture,
} from "../fixtures/repository.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import {
  mockGitHubRepositoryPunchCard,
  mockGitHubRepositoryPunchCardEmpty,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/commits/frequency", () => {
  it("returns hourly commit frequency grouped into seven daily buckets when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryPunchCard("octocat/hello-world", createGitHubRepositoryPunchCardFixture());

    const response = await getRepositoryEndpoint("/octocat/hello-world/commits/frequency");

    expectOkJsonResponse(response, createRepositoryCommitFrequencyFixture());
  });

  it("places commit counts into the matching day and hour buckets regardless of tuple order", async () => {
    mockGitHubRepositoryPunchCard("octocat/unordered-repo", [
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
    mockGitHubRepositoryPunchCardEmpty("octocat/empty-repo");

    const response = await getRepositoryEndpoint("/octocat/empty-repo/commits/frequency");

    expectOkJsonResponse(response, createRepositoryCommitFrequencyFixture([]));
  });
});
