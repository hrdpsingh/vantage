import { HttpResponse, http, type JsonBodyType } from "msw";
import { type Mock, vi } from "vitest";
import { mockServer } from "../setup.ts";

const GITHUB_API_BASE_URL = "https://api.github.com";
const GITHUB_API_URL_PATTERN = /^https:\/\/api\.github\.com\//;
const DEFAULT_NOT_FOUND_DOCUMENTATION_URL =
  "https://docs.github.com/rest/repos/repos#get-a-repository";

export const GITHUB_REPOSITORY_PATHS = {
  overview: "",
  languages: "/languages",
  punchCard: "/stats/punch_card",
  commitActivity: "/stats/commit_activity",
  communityProfile: "/community/profile",
  contributors: "/contributors",
} as const;

function createGitHubNotFoundBody(
  documentationUrl = DEFAULT_NOT_FOUND_DOCUMENTATION_URL,
): JsonBodyType {
  return {
    message: "Not Found",
    documentation_url: documentationUrl,
    status: "404",
  };
}

function mockGitHubRepositoryEndpoint(
  fullName: string,
  path: string,
  resolver: () => Response,
): Mock<(url: string) => void> {
  const onRequest = vi.fn<(url: string) => void>();

  mockServer.use(
    http.get(`${GITHUB_API_BASE_URL}/repos/${fullName}${path}`, ({ request }) => {
      onRequest(request.url);
      return resolver();
    }),
  );

  return onRequest;
}

export function mockGitHubRepositoryJson(
  fullName: string,
  path: string,
  body: JsonBodyType,
  init?: ResponseInit,
): Mock<(url: string) => void> {
  return mockGitHubRepositoryEndpoint(fullName, path, () => HttpResponse.json(body, init));
}

export function mockGitHubRepositoryNoContent(
  fullName: string,
  path: string,
  headers?: HeadersInit,
): Mock<(url: string) => void> {
  return mockGitHubRepositoryEndpoint(
    fullName,
    path,
    () => new HttpResponse(null, { status: 204, headers }),
  );
}

export function mockGitHubRepositoryNotFound(
  fullName: string,
  path: string = GITHUB_REPOSITORY_PATHS.overview,
  documentationUrl?: string,
  headers?: HeadersInit,
): Mock<(url: string) => void> {
  return mockGitHubRepositoryJson(fullName, path, createGitHubNotFoundBody(documentationUrl), {
    status: 404,
    headers,
  });
}

export function spyOnGitHubRequests(): Mock<(url: string) => void> {
  const onRequest = vi.fn<(url: string) => void>();

  mockServer.use(
    http.all(GITHUB_API_URL_PATTERN, ({ request }) => {
      onRequest(request.url);
      return HttpResponse.json(createGitHubNotFoundBody(), { status: 404 });
    }),
  );

  return onRequest;
}
