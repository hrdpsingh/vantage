import { describe, it } from "vitest";
import type { RepositoryLanguages } from "../../src/models/repository.ts";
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

async function expectLanguagesResponse(
  fullName: string,
  githubLanguages: Record<string, number>,
  expected: RepositoryLanguages,
): Promise<void> {
  mockGitHubRepositoryJson(fullName, GITHUB_REPOSITORY_PATHS.languages, githubLanguages);

  const response = await getRepositoryEndpoint(`/${fullName}/languages`);

  expectOkJsonResponse(response, expected);
}

describe(scenarios["3"], () => {
  it("returns a language usage breakdown sorted by bytes descending when a valid owner and repository are provided", async () => {
    await expectLanguagesResponse(
      "octocat/hello-world",
      { JavaScript: 20000, TypeScript: 75000, CSS: 5000 },
      {
        totalBytes: 100000,
        languages: [
          { name: "TypeScript", bytes: 75000, percentage: 75 },
          { name: "JavaScript", bytes: 20000, percentage: 20 },
          { name: "CSS", bytes: 5000, percentage: 5 },
        ],
      },
    );
  });

  it("rounds language usage percentages to two decimal places", async () => {
    await expectLanguagesResponse(
      "octocat/uneven-repo",
      { TypeScript: 2, JavaScript: 1 },
      {
        totalBytes: 3,
        languages: [
          { name: "TypeScript", bytes: 2, percentage: 66.67 },
          { name: "JavaScript", bytes: 1, percentage: 33.33 },
        ],
      },
    );
  });

  it("groups languages comprising less than 1% of the codebase into Other and computes its percentage from combined bytes", async () => {
    await expectLanguagesResponse(
      "octocat/polyglot-repo",
      { TypeScript: 2950, CSS: 30, HTML: 10, Shell: 10 },
      {
        totalBytes: 3000,
        languages: [
          { name: "TypeScript", bytes: 2950, percentage: 98.33 },
          { name: "CSS", bytes: 30, percentage: 1 },
          { name: "Other", bytes: 20, percentage: 0.67 },
        ],
      },
    );
  });

  it("places Other last even when its combined bytes exceed an individual language", async () => {
    await expectLanguagesResponse(
      "octocat/many-small-languages",
      { JavaScript: 200, CSS: 90, TypeScript: 9500, HTML: 80, Shell: 70, Dockerfile: 60 },
      {
        totalBytes: 10000,
        languages: [
          { name: "TypeScript", bytes: 9500, percentage: 95 },
          { name: "JavaScript", bytes: 200, percentage: 2 },
          { name: "Other", bytes: 300, percentage: 3 },
        ],
      },
    );
  });

  it("groups a single language comprising less than 1% of the codebase into Other", async () => {
    await expectLanguagesResponse(
      "octocat/single-small-language",
      { TypeScript: 9950, Shell: 50 },
      {
        totalBytes: 10000,
        languages: [
          { name: "TypeScript", bytes: 9950, percentage: 99.5 },
          { name: "Other", bytes: 50, percentage: 0.5 },
        ],
      },
    );
  });

  it("evaluates the 1% threshold against exact byte share before rounding", async () => {
    await expectLanguagesResponse(
      "octocat/boundary-repo",
      { TypeScript: 98004, CSS: 1000, Shell: 996 },
      {
        totalBytes: 100000,
        languages: [
          { name: "TypeScript", bytes: 98004, percentage: 98 },
          { name: "CSS", bytes: 1000, percentage: 1 },
          { name: "Other", bytes: 996, percentage: 1 },
        ],
      },
    );
  });

  it("groups all languages into Other when every language comprises less than 1% of the codebase", async () => {
    const manyTinyLanguages = Object.fromEntries(
      Array.from({ length: 101 }, (_, index) => [`Language${index + 1}`, 1]),
    );

    await expectLanguagesResponse("octocat/tiny-languages-repo", manyTinyLanguages, {
      totalBytes: 101,
      languages: [{ name: "Other", bytes: 101, percentage: 100 }],
    });
  });

  it("returns an empty language breakdown when a repository has no detected languages", async () => {
    await expectLanguagesResponse("octocat/empty-repo", {}, { totalBytes: 0, languages: [] });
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
