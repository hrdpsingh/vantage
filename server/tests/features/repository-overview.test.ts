import { describe, it } from "vitest";
import {
  createGitHubRepositoryFixture,
  createRepositoryOverviewFixture,
} from "../fixtures/repository.ts";
import {
  expectOkJsonResponse,
  expectRepositoryNotFoundResponse,
  getRepositoryEndpoint,
} from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryJson,
  mockGitHubRepositoryNotFound,
} from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

describe(scenarios["1"], () => {
  it("returns a high-level overview when a valid owner and repository are provided", async () => {
    const repository = createGitHubRepositoryFixture();
    mockGitHubRepositoryJson(repository.full_name, GITHUB_REPOSITORY_PATHS.overview, repository);

    const response = await getRepositoryEndpoint("/octocat/hello-world/overview");

    expectOkJsonResponse(response, createRepositoryOverviewFixture());
  });

  it("returns null for unset optional repository fields", async () => {
    const repository = createGitHubRepositoryFixture({
      name: "minimal-repo",
      full_name: "octocat/minimal-repo",
      html_url: "https://github.com/octocat/minimal-repo",
      description: null,
      homepage: null,
      language: null,
      license: null,
      topics: [],
      archived: true,
      fork: true,
    });
    mockGitHubRepositoryJson(repository.full_name, GITHUB_REPOSITORY_PATHS.overview, repository);

    const response = await getRepositoryEndpoint("/octocat/minimal-repo/overview");

    expectOkJsonResponse(
      response,
      createRepositoryOverviewFixture({
        name: "minimal-repo",
        fullName: "octocat/minimal-repo",
        url: "https://github.com/octocat/minimal-repo",
        description: null,
        homepage: null,
        language: null,
        topics: [],
        license: null,
        isArchived: true,
        isFork: true,
      }),
    );
  });

  it("responds with repository not found when an incorrect owner and repository are provided", async () => {
    mockGitHubRepositoryNotFound("unknown-owner/unknown-repo");

    const response = await getRepositoryEndpoint("/unknown-owner/unknown-repo/overview");

    expectRepositoryNotFoundResponse(response);
  });
});
