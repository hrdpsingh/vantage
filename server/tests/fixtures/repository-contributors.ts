import type { RepositoryContributor, RepositoryContributors } from "../../src/models/repository.ts";
import { buildGitHubAvatarUrl, buildGitHubProfileUrl, DEFAULT_OWNER } from "./repository.ts";

interface GitHubContributorFixture {
  login?: string;
  id?: number;
  node_id?: string;
  avatar_url?: string;
  gravatar_id?: string | null;
  url?: string;
  html_url?: string;
  type: string;
  site_admin?: boolean;
  contributions: number;
}

interface ContributorSeed {
  login: string;
  id: number;
  type: string;
  contributions: number;
}

const DEFAULT_CONTRIBUTIONS = 120;

const DEFAULT_CONTRIBUTOR_SEEDS: readonly ContributorSeed[] = [
  {
    login: DEFAULT_OWNER.login,
    id: DEFAULT_OWNER.id,
    type: "User",
    contributions: DEFAULT_CONTRIBUTIONS,
  },
  {
    login: "hubot",
    id: 480938,
    type: "Bot",
    contributions: 45,
  },
  {
    login: "monalisa",
    id: 90210,
    type: "User",
    contributions: 18,
  },
];

export function createGitHubContributorFixture(
  overrides: Partial<GitHubContributorFixture> = {},
): GitHubContributorFixture {
  const login = overrides.login ?? DEFAULT_OWNER.login;
  const id = overrides.id ?? DEFAULT_OWNER.id;

  return {
    login,
    id,
    node_id: `MDQ6VXNlcj${id}`,
    avatar_url: buildGitHubAvatarUrl(id),
    gravatar_id: "",
    url: `https://api.github.com/users/${login}`,
    html_url: buildGitHubProfileUrl(login),
    type: "User",
    site_admin: false,
    contributions: DEFAULT_CONTRIBUTIONS,
    ...overrides,
  };
}

export function createRepositoryContributorFixture(
  overrides: Partial<RepositoryContributor> & { id?: number } = {},
): RepositoryContributor {
  const { id = DEFAULT_OWNER.id, ...rest } = overrides;
  const username = rest.username ?? DEFAULT_OWNER.login;

  return {
    username,
    avatarUrl: buildGitHubAvatarUrl(id),
    url: buildGitHubProfileUrl(username),
    type: "User",
    contributions: DEFAULT_CONTRIBUTIONS,
    ...rest,
  };
}

export function createGitHubRepositoryContributorsFixture(): GitHubContributorFixture[] {
  return DEFAULT_CONTRIBUTOR_SEEDS.map((seed) => createGitHubContributorFixture(seed));
}

export function createRepositoryContributorsFixture(
  contributors?: RepositoryContributor[],
): RepositoryContributors {
  return {
    contributors: contributors
      ? contributors.map((contributor) => ({ ...contributor }))
      : DEFAULT_CONTRIBUTOR_SEEDS.map(({ login, id, type, contributions }) =>
          createRepositoryContributorFixture({
            username: login,
            id,
            type,
            contributions,
          }),
        ),
  };
}
