import { HttpResponse, http, type JsonBodyType } from "msw";
import { type Mock, vi } from "vitest";
import {
  createGitHubNotFoundFixture,
  type GitHubRepositoryCommitActivityFixture,
  type GitHubRepositoryCommunityProfileFixture,
  type GitHubRepositoryContributorsFixture,
  type GitHubRepositoryFixture,
  type GitHubRepositoryLanguagesFixture,
  type GitHubRepositoryPunchCardFixture,
} from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

const GITHUB_API_BASE_URL = "https://api.github.com";
const GITHUB_API_URL_PATTERN = /^https:\/\/api\.github\.com\//;

export const GITHUB_REPOSITORY_PATHS = {
  overview: "",
  languages: "/languages",
  punchCard: "/stats/punch_card",
  commitActivity: "/stats/commit_activity",
  communityProfile: "/community/profile",
  contributors: "/contributors",
} as const;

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

function mockGitHubRepositoryJson(
  fullName: string,
  path: string,
  body: JsonBodyType,
  init?: ResponseInit,
): Mock<(url: string) => void> {
  return mockGitHubRepositoryEndpoint(fullName, path, () => HttpResponse.json(body, init));
}

type RepositoryJsonMock<TBody extends JsonBodyType> = (fullName: string, body: TBody) => void;

function createJsonMock(path: string): RepositoryJsonMock<JsonBodyType> {
  return (fullName, body) => {
    mockGitHubRepositoryJson(fullName, path, body);
  };
}

function createNoContentMock(path: string): (fullName: string) => void {
  return (fullName) => {
    mockGitHubRepositoryEndpoint(fullName, path, () => new HttpResponse(null, { status: 204 }));
  };
}

export function mockGitHubRepository(
  repository: GitHubRepositoryFixture,
): Mock<(url: string) => void> {
  return mockGitHubRepositoryJson(
    repository.full_name,
    GITHUB_REPOSITORY_PATHS.overview,
    repository,
  );
}

export const mockGitHubRepositoryLanguages: RepositoryJsonMock<GitHubRepositoryLanguagesFixture> =
  createJsonMock(GITHUB_REPOSITORY_PATHS.languages);

export const mockGitHubRepositoryPunchCard: RepositoryJsonMock<GitHubRepositoryPunchCardFixture> =
  createJsonMock(GITHUB_REPOSITORY_PATHS.punchCard);

export const mockGitHubRepositoryPunchCardEmpty = createNoContentMock(
  GITHUB_REPOSITORY_PATHS.punchCard,
);

export const mockGitHubRepositoryCommitActivity: RepositoryJsonMock<GitHubRepositoryCommitActivityFixture> =
  createJsonMock(GITHUB_REPOSITORY_PATHS.commitActivity);

export const mockGitHubRepositoryCommitActivityEmpty = createNoContentMock(
  GITHUB_REPOSITORY_PATHS.commitActivity,
);

export const mockGitHubRepositoryCommunityProfile: RepositoryJsonMock<GitHubRepositoryCommunityProfileFixture> =
  createJsonMock(GITHUB_REPOSITORY_PATHS.communityProfile);

export const mockGitHubRepositoryContributors: RepositoryJsonMock<GitHubRepositoryContributorsFixture> =
  createJsonMock(GITHUB_REPOSITORY_PATHS.contributors);

export const mockGitHubRepositoryContributorsEmpty = createNoContentMock(
  GITHUB_REPOSITORY_PATHS.contributors,
);

export function mockGitHubRepositoryNotFound(
  fullName: string,
  path: string = GITHUB_REPOSITORY_PATHS.overview,
  documentationUrl?: string,
): void {
  mockGitHubRepositoryJson(
    fullName,
    path,
    createGitHubNotFoundFixture(documentationUrl ? { documentation_url: documentationUrl } : {}),
    { status: 404 },
  );
}

export function spyOnGitHubRequests(): Mock<(url: string) => void> {
  const onRequest = vi.fn<(url: string) => void>();

  mockServer.use(
    http.all(GITHUB_API_URL_PATTERN, ({ request }) => {
      onRequest(request.url);
      return HttpResponse.json(createGitHubNotFoundFixture(), { status: 404 });
    }),
  );

  return onRequest;
}
