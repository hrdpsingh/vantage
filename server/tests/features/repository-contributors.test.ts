import { describe, it } from "vitest";
import {
  createGitHubContributorFixture,
  createGitHubRepositoryContributorsFixture,
  createRepositoryContributorFixture,
  createRepositoryContributorsFixture,
} from "../fixtures/repository-contributors.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryJson,
  mockGitHubRepositoryNoContent,
} from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

describe(scenarios["7"], () => {
  it("returns top contributors and their details sorted by contributions descending when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryJson(
      "octocat/hello-world",
      GITHUB_REPOSITORY_PATHS.contributors,
      createGitHubRepositoryContributorsFixture(),
    );

    const response = await getRepositoryEndpoint("/octocat/hello-world/contributors");

    expectOkJsonResponse(response, createRepositoryContributorsFixture());
  });

  it("sorts contributors by contributions descending and limits the response to the top ten", async () => {
    const contributorCounts = [12, 85, 3, 140, 27, 64, 9, 51, 102, 19, 38, 73];
    const githubContributors = contributorCounts.map((contributions, index) =>
      createGitHubContributorFixture({
        login: `contributor-${index + 1}`,
        id: 1000 + index,
        contributions,
      }),
    );

    mockGitHubRepositoryJson(
      "octocat/popular-repo",
      GITHUB_REPOSITORY_PATHS.contributors,
      githubContributors,
    );

    const response = await getRepositoryEndpoint("/octocat/popular-repo/contributors");

    const expectedTopTen: ReadonlyArray<readonly [number, number]> = [
      [4, 140],
      [9, 102],
      [2, 85],
      [12, 73],
      [6, 64],
      [8, 51],
      [11, 38],
      [5, 27],
      [10, 19],
      [1, 12],
    ];

    expectOkJsonResponse(
      response,
      createRepositoryContributorsFixture(
        expectedTopTen.map(([contributorNumber, contributions]) =>
          createRepositoryContributorFixture({
            username: `contributor-${contributorNumber}`,
            id: 999 + contributorNumber,
            contributions,
          }),
        ),
      ),
    );
  });

  it("returns null for omitted optional contributor details and excludes entries without a username", async () => {
    mockGitHubRepositoryJson("octocat/partial-repo", GITHUB_REPOSITORY_PATHS.contributors, [
      {
        login: "octocat",
        type: "User",
        contributions: 25,
      },
      {
        type: "Anonymous",
        contributions: 10,
      },
    ]);

    const response = await getRepositoryEndpoint("/octocat/partial-repo/contributors");

    expectOkJsonResponse(
      response,
      createRepositoryContributorsFixture([
        createRepositoryContributorFixture({
          username: "octocat",
          avatarUrl: null,
          url: null,
          contributions: 25,
        }),
      ]),
    );
  });

  it("returns an empty contributors list when a repository has no commits", async () => {
    mockGitHubRepositoryNoContent("octocat/empty-repo", GITHUB_REPOSITORY_PATHS.contributors);

    const response = await getRepositoryEndpoint("/octocat/empty-repo/contributors");

    expectOkJsonResponse(response, createRepositoryContributorsFixture([]));
  });
});
