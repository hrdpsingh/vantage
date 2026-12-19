import { describe, expect, it } from "vitest";
import { createGitHubRepositoryFixture } from "../fixtures/repository.ts";
import { createRepositoryClient, expectTooManyRequestsJsonResponse } from "../helpers/api.ts";
import { GITHUB_REPOSITORY_PATHS, mockGitHubRepositoryJson } from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_WINDOW_SECONDS = 60;
const OVERVIEW_ENDPOINT = "/octocat/hello-world/overview";

describe(scenarios["9"], () => {
  it("responds with 429 Too Many Requests, a JSON error, a Retry-After header, and no outbound GitHub request once the rate limit is reached", async () => {
    const repository = createGitHubRepositoryFixture();
    const onGitHubRequest = mockGitHubRepositoryJson(
      repository.full_name,
      GITHUB_REPOSITORY_PATHS.overview,
      repository,
    );
    const getEndpoint = createRepositoryClient();

    for (let attempt = 0; attempt < RATE_LIMIT_MAX_REQUESTS; attempt += 1) {
      const allowedResponse = await getEndpoint(OVERVIEW_ENDPOINT);
      expect(allowedResponse.status).toBe(200);
    }

    expect(onGitHubRequest).toHaveBeenCalledTimes(RATE_LIMIT_MAX_REQUESTS);
    onGitHubRequest.mockClear();

    const rejectedResponse = await getEndpoint(OVERVIEW_ENDPOINT);

    expectTooManyRequestsJsonResponse(rejectedResponse, RATE_LIMIT_WINDOW_SECONDS);
    expect(onGitHubRequest).not.toHaveBeenCalled();
  });
});
