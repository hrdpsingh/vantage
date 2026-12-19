import type { JsonBodyType } from "msw";
import request, { type Response } from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
  createGitHubRepositoryCommitActivityFixture,
  createGitHubRepositoryPunchCardFixture,
  createRepositoryCommitActivityFixture,
  createRepositoryCommitFrequencyFixture,
} from "../fixtures/repository-commits.ts";
import {
  createGitHubRepositoryContributorsFixture,
  createRepositoryContributorsFixture,
} from "../fixtures/repository-contributors.ts";
import {
  createGitHubRepositoryCommunityProfileFixture,
  createRepositoryHealthFixture,
} from "../fixtures/repository-health.ts";
import {
  createGitHubRepositoryFixture,
  createRepositoryOverviewFixture,
} from "../fixtures/repository.ts";
import {
  createRepositoryClient,
  expectBadRequestJsonResponse,
  expectOkJsonResponse,
  expectRepositoryNotFoundResponse,
} from "../helpers/api.ts";
import {
  GITHUB_REPOSITORY_PATHS,
  mockGitHubRepositoryJson,
  mockGitHubRepositoryNoContent,
  mockGitHubRepositoryNotFound,
} from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

const REPOSITORY_FULL_NAME = "octocat/hello-world";
const ALLOWED_CORS_ORIGIN = "http://localhost:5173";
const RATE_LIMIT_HEADER = "x-ratelimit-limit";
const RATE_LIMIT_REMAINING_HEADER = "x-ratelimit-remaining";

interface GitHubBackedEndpointCase {
  readonly endpointPath: string;
  readonly githubPath: string;
  readonly createGitHubBody: () => JsonBodyType;
  readonly createExpectedBody: () => unknown;
}

interface NoContentEndpointCase {
  readonly endpointPath: string;
  readonly githubPath: string;
  readonly createExpectedBody: () => unknown;
}

interface InvalidRateLimitHeadersCase {
  readonly label: string;
  readonly limit: string;
  readonly remaining: string;
}

const GITHUB_BACKED_ENDPOINTS: readonly GitHubBackedEndpointCase[] = [
  {
    endpointPath: "/overview",
    githubPath: GITHUB_REPOSITORY_PATHS.overview,
    createGitHubBody: () => createGitHubRepositoryFixture(),
    createExpectedBody: () => createRepositoryOverviewFixture(),
  },
  {
    endpointPath: "/languages",
    githubPath: GITHUB_REPOSITORY_PATHS.languages,
    createGitHubBody: () => ({ TypeScript: 75000, JavaScript: 25000 }),
    createExpectedBody: () => ({
      totalBytes: 100000,
      languages: [
        { name: "TypeScript", bytes: 75000, percentage: 75 },
        { name: "JavaScript", bytes: 25000, percentage: 25 },
      ],
    }),
  },
  {
    endpointPath: "/commits/frequency",
    githubPath: GITHUB_REPOSITORY_PATHS.punchCard,
    createGitHubBody: () => createGitHubRepositoryPunchCardFixture(),
    createExpectedBody: () => createRepositoryCommitFrequencyFixture(),
  },
  {
    endpointPath: "/commits/activity",
    githubPath: GITHUB_REPOSITORY_PATHS.commitActivity,
    createGitHubBody: () => createGitHubRepositoryCommitActivityFixture(),
    createExpectedBody: () => createRepositoryCommitActivityFixture(),
  },
  {
    endpointPath: "/health",
    githubPath: GITHUB_REPOSITORY_PATHS.communityProfile,
    createGitHubBody: () => createGitHubRepositoryCommunityProfileFixture(),
    createExpectedBody: () => createRepositoryHealthFixture(),
  },
  {
    endpointPath: "/contributors",
    githubPath: GITHUB_REPOSITORY_PATHS.contributors,
    createGitHubBody: () => createGitHubRepositoryContributorsFixture(),
    createExpectedBody: () => createRepositoryContributorsFixture(),
  },
];

const NO_CONTENT_ENDPOINTS: readonly NoContentEndpointCase[] = [
  {
    endpointPath: "/commits/frequency",
    githubPath: GITHUB_REPOSITORY_PATHS.punchCard,
    createExpectedBody: () => createRepositoryCommitFrequencyFixture([]),
  },
  {
    endpointPath: "/commits/activity",
    githubPath: GITHUB_REPOSITORY_PATHS.commitActivity,
    createExpectedBody: () => createRepositoryCommitActivityFixture([]),
  },
  {
    endpointPath: "/contributors",
    githubPath: GITHUB_REPOSITORY_PATHS.contributors,
    createExpectedBody: () => createRepositoryContributorsFixture([]),
  },
];

const INVALID_RATE_LIMIT_HEADERS_CASES: readonly InvalidRateLimitHeadersCase[] = [
  { label: "non-numeric values", limit: "unlimited", remaining: "unknown" },
  { label: "negative values", limit: "-1", remaining: "-5" },
  { label: "decimal values", limit: "60.5", remaining: "42.25" },
  { label: "empty or whitespace values", limit: "", remaining: "   " },
];

function createRateLimitHeaders(limit: string, remaining: string): Record<string, string> {
  return {
    [RATE_LIMIT_HEADER]: limit,
    [RATE_LIMIT_REMAINING_HEADER]: remaining,
  };
}

function expectRateLimitHeaders(response: Response, limit: string, remaining: string): void {
  expect(response.headers[RATE_LIMIT_HEADER]).toBe(limit);
  expect(response.headers[RATE_LIMIT_REMAINING_HEADER]).toBe(remaining);
}

function expectNoRateLimitHeaders(response: Response): void {
  expect(response.headers[RATE_LIMIT_HEADER]).toBeUndefined();
  expect(response.headers[RATE_LIMIT_REMAINING_HEADER]).toBeUndefined();
}

function expectExposedRateLimitHeaders(response: Response): void {
  const exposeHeaders = response.headers["access-control-expose-headers"];
  expect(exposeHeaders).toBeTypeOf("string");

  const exposedHeaderNames = (exposeHeaders ?? "")
    .split(",")
    .map((headerName) => headerName.trim().toLowerCase());

  expect(exposedHeaderNames).toContain(RATE_LIMIT_HEADER);
  expect(exposedHeaderNames).toContain(RATE_LIMIT_REMAINING_HEADER);
}

describe(scenarios["10"], () => {
  it.each(GITHUB_BACKED_ENDPOINTS)(
    "forwards X-RateLimit-Limit and X-RateLimit-Remaining on GET /:owner/:repository$endpointPath",
    async ({ endpointPath, githubPath, createGitHubBody, createExpectedBody }) => {
      mockGitHubRepositoryJson(REPOSITORY_FULL_NAME, githubPath, createGitHubBody(), {
        headers: createRateLimitHeaders("60", "42"),
      });

      const getEndpoint = createRepositoryClient();
      const response = await getEndpoint(`/${REPOSITORY_FULL_NAME}${endpointPath}`);

      expectOkJsonResponse(response, createExpectedBody());
      expectRateLimitHeaders(response, "60", "42");
    },
  );

  it("preserves a remaining request count of 0", async () => {
    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
      { headers: createRateLimitHeaders("60", "0") },
    );

    const getEndpoint = createRepositoryClient();
    const response = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);

    expectOkJsonResponse(response, createRepositoryOverviewFixture());
    expectRateLimitHeaders(response, "60", "0");
  });

  it("reads fresh rate limit headers from each GitHub response across consecutive requests", async () => {
    const getEndpoint = createRepositoryClient();

    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
      { headers: createRateLimitHeaders("60", "42") },
    );
    const firstResponse = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);

    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
      { headers: createRateLimitHeaders("60", "41") },
    );
    const secondResponse = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);

    expectOkJsonResponse(firstResponse, createRepositoryOverviewFixture());
    expectRateLimitHeaders(firstResponse, "60", "42");
    expectOkJsonResponse(secondResponse, createRepositoryOverviewFixture());
    expectRateLimitHeaders(secondResponse, "60", "41");
  });

  it.each(NO_CONTENT_ENDPOINTS)(
    "forwards X-RateLimit-Limit and X-RateLimit-Remaining on 204-backed responses for GET /:owner/:repository$endpointPath",
    async ({ endpointPath, githubPath, createExpectedBody }) => {
      mockGitHubRepositoryNoContent(
        "octocat/empty-repo",
        githubPath,
        createRateLimitHeaders("60", "37"),
      );

      const getEndpoint = createRepositoryClient();
      const response = await getEndpoint(`/octocat/empty-repo${endpointPath}`);

      expectOkJsonResponse(response, createExpectedBody());
      expectRateLimitHeaders(response, "60", "37");
    },
  );

  it.each(GITHUB_BACKED_ENDPOINTS)(
    "forwards X-RateLimit-Limit and X-RateLimit-Remaining on 404 Not Found responses for GET /:owner/:repository$endpointPath",
    async ({ endpointPath, githubPath }) => {
      mockGitHubRepositoryNotFound(
        "unknown-owner/unknown-repo",
        githubPath,
        undefined,
        createRateLimitHeaders("60", "58"),
      );

      const getEndpoint = createRepositoryClient();
      const response = await getEndpoint(`/unknown-owner/unknown-repo${endpointPath}`);

      expectRepositoryNotFoundResponse(response);
      expectRateLimitHeaders(response, "60", "58");
    },
  );

  it("omits rate limit headers and still succeeds when GitHub omits them", async () => {
    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
    );

    const getEndpoint = createRepositoryClient();
    const response = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);

    expectOkJsonResponse(response, createRepositoryOverviewFixture());
    expectNoRateLimitHeaders(response);
  });

  it.each(INVALID_RATE_LIMIT_HEADERS_CASES)(
    "omits rate limit headers and still succeeds when GitHub returns $label",
    async ({ limit, remaining }) => {
      mockGitHubRepositoryJson(
        REPOSITORY_FULL_NAME,
        GITHUB_REPOSITORY_PATHS.overview,
        createGitHubRepositoryFixture(),
        { headers: createRateLimitHeaders(limit, remaining) },
      );

      const getEndpoint = createRepositoryClient();
      const response = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);

      expectOkJsonResponse(response, createRepositoryOverviewFixture());
      expectNoRateLimitHeaders(response);
    },
  );

  it("does not leak GitHub rate limit headers onto subsequent requests that do not call GitHub", async () => {
    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
      { headers: createRateLimitHeaders("60", "42") },
    );

    const getEndpoint = createRepositoryClient();
    const okResponse = await getEndpoint(`/${REPOSITORY_FULL_NAME}/overview`);
    expectRateLimitHeaders(okResponse, "60", "42");

    const badRequestResponse = await getEndpoint("/%2e/hello-world/overview");
    expectBadRequestJsonResponse(badRequestResponse);
    expectNoRateLimitHeaders(badRequestResponse);
  });

  it("exposes X-RateLimit-Limit and X-RateLimit-Remaining via CORS Access-Control-Expose-Headers on 200 OK responses", async () => {
    mockGitHubRepositoryJson(
      REPOSITORY_FULL_NAME,
      GITHUB_REPOSITORY_PATHS.overview,
      createGitHubRepositoryFixture(),
      { headers: createRateLimitHeaders("60", "42") },
    );

    const app = createApp({ corsOrigin: ALLOWED_CORS_ORIGIN });
    const response = await request(app)
      .get(`/${REPOSITORY_FULL_NAME}/overview`)
      .set("Origin", ALLOWED_CORS_ORIGIN);

    expectOkJsonResponse(response, createRepositoryOverviewFixture());
    expect(response.headers["access-control-allow-origin"]).toBe(ALLOWED_CORS_ORIGIN);
    expectExposedRateLimitHeaders(response);
    expectRateLimitHeaders(response, "60", "42");
  });

  it("exposes X-RateLimit-Limit and X-RateLimit-Remaining via CORS Access-Control-Expose-Headers on 404 Not Found responses", async () => {
    mockGitHubRepositoryNotFound(
      "unknown-owner/unknown-repo",
      GITHUB_REPOSITORY_PATHS.overview,
      undefined,
      createRateLimitHeaders("60", "58"),
    );

    const app = createApp({ corsOrigin: ALLOWED_CORS_ORIGIN });
    const response = await request(app)
      .get("/unknown-owner/unknown-repo/overview")
      .set("Origin", ALLOWED_CORS_ORIGIN);

    expectRepositoryNotFoundResponse(response);
    expect(response.headers["access-control-allow-origin"]).toBe(ALLOWED_CORS_ORIGIN);
    expectExposedRateLimitHeaders(response);
    expectRateLimitHeaders(response, "60", "58");
  });
});
