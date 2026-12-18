import type { components } from "../../src/types/api";

export type RepositoryContributors = components["schemas"]["RepositoryContributors"];
export type RepositoryContributor = RepositoryContributors["contributors"][number];

export const repositoryContributorsFixture = {
  contributors: [
    {
      username: "octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
      url: "https://github.com/octocat",
      type: "User",
      contributions: 128,
    },
    {
      username: "hubot",
      avatarUrl: "https://avatars.githubusercontent.com/u/480938?v=4",
      url: "https://github.com/hubot",
      type: "Bot",
      contributions: 37,
    },
  ],
} satisfies RepositoryContributors;

export function createRepositoryContributors(
  overrides: Partial<RepositoryContributors> = {},
): RepositoryContributors {
  return {
    ...repositoryContributorsFixture,
    ...overrides,
  };
}
