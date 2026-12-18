import type { RepositoryOverview } from "../../src/models/repository.ts";

export function buildGitHubAvatarUrl(userId: number): string {
  return `https://avatars.githubusercontent.com/u/${userId}?v=4`;
}

export function buildGitHubProfileUrl(login: string): string {
  return `https://github.com/${login}`;
}

export const DEFAULT_OWNER = {
  login: "octocat",
  id: 583231,
  avatarUrl: buildGitHubAvatarUrl(583231),
  url: buildGitHubProfileUrl("octocat"),
} as const;

export const DEFAULT_REPOSITORY = {
  id: 1296269,
  nodeId: "MDEwOlJlcG9zaXRvcnkxMjk2MjY5",
  name: "hello-world",
  fullName: "octocat/hello-world",
  description: "My first repository on GitHub!",
  url: "https://github.com/octocat/hello-world",
  homepage: "https://octocat.github.io/hello-world",
  language: "TypeScript",
  topics: ["dashboard", "github"],
  license: {
    key: "mit",
    name: "MIT License",
    spdxId: "MIT",
  },
  defaultBranch: "main",
  stars: 1200,
  forks: 340,
  watchers: 85,
  openIssues: 12,
  createdAt: "2020-01-15T10:30:00Z",
  updatedAt: "2026-12-01T14:20:00Z",
  pushedAt: "2026-12-10T09:45:00Z",
} as const;

interface GitHubRepositoryFixture {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  private: boolean;
  owner: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  };
  html_url: string;
  description: string | null;
  fork: boolean;
  homepage: string | null;
  stargazers_count: number;
  watchers_count: number;
  subscribers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  license: {
    key: string;
    name: string;
    spdx_id: string;
  } | null;
  default_branch: string;
  archived: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
}

export function createGitHubRepositoryFixture(
  overrides: Partial<GitHubRepositoryFixture> = {},
): GitHubRepositoryFixture {
  return {
    id: DEFAULT_REPOSITORY.id,
    node_id: DEFAULT_REPOSITORY.nodeId,
    name: DEFAULT_REPOSITORY.name,
    full_name: DEFAULT_REPOSITORY.fullName,
    private: false,
    owner: {
      login: DEFAULT_OWNER.login,
      id: DEFAULT_OWNER.id,
      avatar_url: DEFAULT_OWNER.avatarUrl,
      html_url: DEFAULT_OWNER.url,
    },
    html_url: DEFAULT_REPOSITORY.url,
    description: DEFAULT_REPOSITORY.description,
    fork: false,
    homepage: DEFAULT_REPOSITORY.homepage,
    stargazers_count: DEFAULT_REPOSITORY.stars,
    watchers_count: DEFAULT_REPOSITORY.stars,
    subscribers_count: DEFAULT_REPOSITORY.watchers,
    forks_count: DEFAULT_REPOSITORY.forks,
    open_issues_count: DEFAULT_REPOSITORY.openIssues,
    language: DEFAULT_REPOSITORY.language,
    topics: [...DEFAULT_REPOSITORY.topics],
    license: {
      key: DEFAULT_REPOSITORY.license.key,
      name: DEFAULT_REPOSITORY.license.name,
      spdx_id: DEFAULT_REPOSITORY.license.spdxId,
    },
    default_branch: DEFAULT_REPOSITORY.defaultBranch,
    archived: false,
    created_at: DEFAULT_REPOSITORY.createdAt,
    updated_at: DEFAULT_REPOSITORY.updatedAt,
    pushed_at: DEFAULT_REPOSITORY.pushedAt,
    ...overrides,
  };
}

export function createRepositoryOverviewFixture(
  overrides: Partial<RepositoryOverview> = {},
): RepositoryOverview {
  return {
    name: DEFAULT_REPOSITORY.name,
    fullName: DEFAULT_REPOSITORY.fullName,
    owner: DEFAULT_OWNER.login,
    ownerAvatarUrl: DEFAULT_OWNER.avatarUrl,
    description: DEFAULT_REPOSITORY.description,
    url: DEFAULT_REPOSITORY.url,
    homepage: DEFAULT_REPOSITORY.homepage,
    language: DEFAULT_REPOSITORY.language,
    topics: [...DEFAULT_REPOSITORY.topics],
    license: DEFAULT_REPOSITORY.license.name,
    defaultBranch: DEFAULT_REPOSITORY.defaultBranch,
    stars: DEFAULT_REPOSITORY.stars,
    forks: DEFAULT_REPOSITORY.forks,
    watchers: DEFAULT_REPOSITORY.watchers,
    openIssues: DEFAULT_REPOSITORY.openIssues,
    isArchived: false,
    isFork: false,
    createdAt: DEFAULT_REPOSITORY.createdAt,
    updatedAt: DEFAULT_REPOSITORY.updatedAt,
    pushedAt: DEFAULT_REPOSITORY.pushedAt,
    ...overrides,
  };
}
