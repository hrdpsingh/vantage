import { describe, it } from "vitest";
import {
  createGitHubRepositoryLanguagesFixture,
  createRepositoryLanguagesFixture,
} from "../fixtures/repository.ts";
import {
  expectOkJsonResponse,
  expectRepositoryNotFoundResponse,
  getRepositoryEndpoint,
} from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryLanguages,
  mockGitHubRepositoryNotFound,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/languages", () => {
  it("returns a language usage breakdown sorted by bytes descending when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryLanguages("octocat/hello-world", createGitHubRepositoryLanguagesFixture());

    const response = await getRepositoryEndpoint("/octocat/hello-world/languages");

    expectOkJsonResponse(response, createRepositoryLanguagesFixture());
  });

  it("rounds language usage percentages to two decimal places", async () => {
    mockGitHubRepositoryLanguages(
      "octocat/uneven-repo",
      createGitHubRepositoryLanguagesFixture({
        TypeScript: 2,
        JavaScript: 1,
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/uneven-repo/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 3,
        languages: [
          { name: "TypeScript", bytes: 2, percentage: 66.67 },
          { name: "JavaScript", bytes: 1, percentage: 33.33 },
        ],
      }),
    );
  });

  it("returns an empty language breakdown when a repository has no detected languages", async () => {
    mockGitHubRepositoryLanguages("octocat/empty-repo", createGitHubRepositoryLanguagesFixture({}));

    const response = await getRepositoryEndpoint("/octocat/empty-repo/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 0,
        languages: [],
      }),
    );
  });

  it("responds with repository not found when an incorrect owner and repository are provided", async () => {
    mockGitHubRepositoryNotFound(
      "unknown-owner/unknown-repo",
      GITHUB_REPOSITORY_PATHS.languages,
      "https://docs.github.com/rest/repos/repos#list-repository-languages",
    );

    const response = await getRepositoryEndpoint("/unknown-owner/unknown-repo/languages");

    expectRepositoryNotFoundResponse(response);
  });
});
