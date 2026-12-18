import type { components } from "../../src/types/api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];

export const repositoryOverviewFixture = {
  name: "hello-world",
  fullName: "octocat/hello-world",
  owner: "octocat",
  ownerAvatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
  description: "My first repository on GitHub!",
  url: "https://github.com/octocat/hello-world",
  homepage: null,
  language: "TypeScript",
  topics: ["demo"],
  license: "MIT",
  defaultBranch: "main",
  stars: 42,
  forks: 10,
  watchers: 42,
  openIssues: 2,
  isArchived: false,
  isFork: false,
  createdAt: "2011-01-26T19:01:12Z",
  updatedAt: "2026-01-01T00:00:00Z",
  pushedAt: "2026-01-01T00:00:00Z",
} satisfies RepositoryOverview;

export function createRepositoryOverview(
  overrides: Partial<RepositoryOverview> = {},
): RepositoryOverview {
  return {
    ...repositoryOverviewFixture,
    ...overrides,
  };
}
