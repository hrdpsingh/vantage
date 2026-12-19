import { describe, it } from "vitest";
import {
  buildGitHubRepositoryBlobUrl,
  createGitHubCommunityHealthFileFixture,
  createGitHubRepositoryCommunityProfileFixture,
  createRepositoryHealthFixture,
} from "../fixtures/repository-health.ts";
import { expectOkJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import { GITHUB_REPOSITORY_PATHS, mockGitHubRepositoryJson } from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

describe(scenarios["6"], () => {
  it("returns a repository health check when a valid owner and repository are provided", async () => {
    mockGitHubRepositoryJson(
      "octocat/hello-world",
      GITHUB_REPOSITORY_PATHS.communityProfile,
      createGitHubRepositoryCommunityProfileFixture(),
    );

    const response = await getRepositoryEndpoint("/octocat/hello-world/health");

    expectOkJsonResponse(response, createRepositoryHealthFixture());
  });

  it("returns null for missing optional fields and community health files", async () => {
    mockGitHubRepositoryJson(
      "octocat/minimal-repo",
      GITHUB_REPOSITORY_PATHS.communityProfile,
      createGitHubRepositoryCommunityProfileFixture({
        health_percentage: 0,
        description: null,
        documentation: null,
        updated_at: null,
        files: {
          code_of_conduct: null,
          code_of_conduct_file: null,
          license: null,
          contributing: null,
          readme: null,
          issue_template: null,
          pull_request_template: null,
        },
      }),
    );

    const response = await getRepositoryEndpoint("/octocat/minimal-repo/health");

    expectOkJsonResponse(
      response,
      createRepositoryHealthFixture({
        healthPercentage: 0,
        description: null,
        documentation: null,
        updatedAt: null,
        files: {
          readme: null,
          contributing: null,
          issueTemplate: null,
          pullRequestTemplate: null,
          codeOfConduct: null,
          license: null,
        },
      }),
    );
  });

  it("falls back to the code of conduct file url and handles an omitted license url", async () => {
    const fullName = "octocat/partial-repo";

    mockGitHubRepositoryJson(
      fullName,
      GITHUB_REPOSITORY_PATHS.communityProfile,
      createGitHubRepositoryCommunityProfileFixture({
        health_percentage: 62,
        documentation: null,
        files: {
          readme: createGitHubCommunityHealthFileFixture("README.md", fullName),
          code_of_conduct: {
            key: "other",
            name: "Other",
            url: `https://api.github.com/repos/${fullName}/community/code_of_conduct`,
            html_url: null,
          },
          code_of_conduct_file: createGitHubCommunityHealthFileFixture(
            "CODE_OF_CONDUCT.md",
            fullName,
          ),
          license: {
            key: "other",
            name: "Other",
            spdx_id: null,
            url: null,
            node_id: "MDc6TGljZW5zZTA=",
          },
          contributing: null,
          issue_template: null,
          pull_request_template: null,
        },
      }),
    );

    const response = await getRepositoryEndpoint(`/${fullName}/health`);

    expectOkJsonResponse(
      response,
      createRepositoryHealthFixture({
        healthPercentage: 62,
        documentation: null,
        files: {
          readme: buildGitHubRepositoryBlobUrl("README.md", fullName),
          contributing: null,
          issueTemplate: null,
          pullRequestTemplate: null,
          codeOfConduct: {
            name: "Other",
            url: buildGitHubRepositoryBlobUrl("CODE_OF_CONDUCT.md", fullName),
          },
          license: {
            name: "Other",
            spdxId: null,
            url: null,
          },
        },
      }),
    );
  });
});
