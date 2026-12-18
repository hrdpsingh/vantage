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

  it("groups languages comprising less than 1% of the codebase into Other and computes its percentage from combined bytes", async () => {
    mockGitHubRepositoryLanguages(
      "octocat/polyglot-repo",
      createGitHubRepositoryLanguagesFixture({
        TypeScript: 2950,
        CSS: 30,
        HTML: 10,
        Shell: 10,
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/polyglot-repo/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 3000,
        languages: [
          { name: "TypeScript", bytes: 2950, percentage: 98.33 },
          { name: "CSS", bytes: 30, percentage: 1 },
          { name: "Other", bytes: 20, percentage: 0.67 },
        ],
      }),
    );
  });

  it("places Other last even when its combined bytes exceed an individual language", async () => {
    mockGitHubRepositoryLanguages(
      "octocat/many-small-languages",
      createGitHubRepositoryLanguagesFixture({
        JavaScript: 200,
        CSS: 90,
        TypeScript: 9500,
        HTML: 80,
        Shell: 70,
        Dockerfile: 60,
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/many-small-languages/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 10000,
        languages: [
          { name: "TypeScript", bytes: 9500, percentage: 95 },
          { name: "JavaScript", bytes: 200, percentage: 2 },
          { name: "Other", bytes: 300, percentage: 3 },
        ],
      }),
    );
  });

  it("groups a single language comprising less than 1% of the codebase into Other", async () => {
    mockGitHubRepositoryLanguages(
      "octocat/single-small-language",
      createGitHubRepositoryLanguagesFixture({
        TypeScript: 9950,
        Shell: 50,
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/single-small-language/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 10000,
        languages: [
          { name: "TypeScript", bytes: 9950, percentage: 99.5 },
          { name: "Other", bytes: 50, percentage: 0.5 },
        ],
      }),
    );
  });

  it("evaluates the 1% threshold against exact byte share before rounding", async () => {
    mockGitHubRepositoryLanguages(
      "octocat/boundary-repo",
      createGitHubRepositoryLanguagesFixture({
        TypeScript: 98004,
        CSS: 1000,
        Shell: 996,
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/boundary-repo/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 100000,
        languages: [
          { name: "TypeScript", bytes: 98004, percentage: 98 },
          { name: "CSS", bytes: 1000, percentage: 1 },
          { name: "Other", bytes: 996, percentage: 1 },
        ],
      }),
    );
  });

  it("groups all languages into Other when every language comprises less than 1% of the codebase", async () => {
    const manyTinyLanguages = Object.fromEntries(
      Array.from({ length: 101 }, (_, index) => [`Language${index + 1}`, 1]),
    );

    mockGitHubRepositoryLanguages(
      "octocat/tiny-languages-repo",
      createGitHubRepositoryLanguagesFixture(manyTinyLanguages),
    );

    const response = await getRepositoryEndpoint("/octocat/tiny-languages-repo/languages");

    expectOkJsonResponse(
      response,
      createRepositoryLanguagesFixture({
        totalBytes: 101,
        languages: [{ name: "Other", bytes: 101, percentage: 100 }],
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
