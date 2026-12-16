import {
  DAYS_OF_WEEK,
  type DailyCommitFrequency,
  HOURS_PER_DAY,
  type RepositoryCommitActivity,
  type RepositoryCommitFrequency,
  type RepositoryContributor,
  type RepositoryContributors,
  type RepositoryHealth,
  type RepositoryHealthFiles,
  type RepositoryLanguages,
  type RepositoryOverview,
} from "../../src/models/repository.ts";
import { MILLISECONDS_PER_SECOND, unixSecondsToIsoString } from "../../src/utilities/time.ts";

function buildGitHubAvatarUrl(userId: number): string {
  return `https://avatars.githubusercontent.com/u/${userId}?v=4`;
}

function buildGitHubProfileUrl(login: string): string {
  return `https://github.com/${login}`;
}

const DEFAULT_OWNER = {
  login: "octocat",
  id: 583231,
  avatarUrl: buildGitHubAvatarUrl(583231),
  url: buildGitHubProfileUrl("octocat"),
} as const;

const DEFAULT_REPOSITORY = {
  id: 1296269,
  nodeId: "MDEwOlJlcG9zaXRvcnkxMjk2MjY5",
  name: "hello-world",
  fullName: "octocat/hello-world",
  description: "My first repository on GitHub!",
  url: "https://github.com/octocat/hello-world",
  homepage: "https://octocat.github.io/hello-world",
  apiUrl: "https://api.github.com/repos/octocat/hello-world",
  blobUrl: "https://github.com/octocat/hello-world/blob/main",
  language: "TypeScript",
  topics: ["dashboard", "github"],
  license: {
    key: "mit",
    name: "MIT License",
    spdxId: "MIT",
    apiUrl: "https://api.github.com/licenses/mit",
    nodeId: "MDc6TGljZW5zZW1pdA==",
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

export interface GitHubRepositoryFixture {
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

export type GitHubRepositoryLanguagesFixture = Record<string, number>;

export function createGitHubRepositoryLanguagesFixture(
  languages: GitHubRepositoryLanguagesFixture = {
    JavaScript: 20000,
    TypeScript: 75000,
    CSS: 5000,
  },
): GitHubRepositoryLanguagesFixture {
  return { ...languages };
}

export function createRepositoryLanguagesFixture(
  overrides: Partial<RepositoryLanguages> = {},
): RepositoryLanguages {
  return {
    totalBytes: 100000,
    languages: [
      { name: "TypeScript", bytes: 75000, percentage: 75 },
      { name: "JavaScript", bytes: 20000, percentage: 20 },
      { name: "CSS", bytes: 5000, percentage: 5 },
    ],
    ...overrides,
  };
}

export type GitHubPunchCardEntry = [number, number, number];
export type GitHubRepositoryPunchCardFixture = GitHubPunchCardEntry[];

const DEFAULT_PUNCH_CARD_COUNTS: GitHubPunchCardEntry[] = [
  [0, 9, 2],
  [1, 14, 5],
  [3, 10, 3],
  [5, 17, 4],
  [6, 23, 1],
];

export function createGitHubRepositoryPunchCardFixture(
  entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): GitHubRepositoryPunchCardFixture {
  const counts = new Map<string, number>();

  for (const [day, hour, commits] of entries) {
    counts.set(`${day}:${hour}`, commits);
  }

  const punchCard: GitHubRepositoryPunchCardFixture = [];

  for (let day = 0; day < DAYS_OF_WEEK.length; day += 1) {
    for (let hour = 0; hour < HOURS_PER_DAY; hour += 1) {
      punchCard.push([day, hour, counts.get(`${day}:${hour}`) ?? 0]);
    }
  }

  return punchCard;
}

export function createRepositoryCommitFrequencyFixture(
  entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): RepositoryCommitFrequency {
  const days: DailyCommitFrequency[] = DAYS_OF_WEEK.map((day) => ({
    day,
    hours: Array.from({ length: HOURS_PER_DAY }, () => 0),
  }));

  let totalCommits = 0;

  for (const [day, hour, commits] of entries) {
    const dayBucket = days[day];
    if (dayBucket && hour >= 0 && hour < HOURS_PER_DAY) {
      dayBucket.hours[hour] = commits;
      totalCommits += commits;
    }
  }

  return {
    totalCommits,
    days,
  };
}

export interface GitHubCommitActivityEntryFixture {
  days: number[];
  total: number;
  week: number;
}

export type GitHubRepositoryCommitActivityFixture = GitHubCommitActivityEntryFixture[];

const WEEKS_PER_YEAR = 52;
const SECONDS_PER_WEEK = 7 * 24 * 60 * 60;
const FIRST_COMMIT_ACTIVITY_WEEK = Date.UTC(2025, 11, 21) / MILLISECONDS_PER_SECOND;

const DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX: Record<number, number[]> = {
  0: [1, 0, 2, 0, 0, 0, 0],
  12: [0, 3, 1, 2, 1, 0, 0],
  25: [0, 0, 4, 2, 3, 1, 0],
  51: [2, 1, 0, 3, 2, 1, 0],
};

function createDefaultCommitActivityEntries(): GitHubRepositoryCommitActivityFixture {
  return Array.from({ length: WEEKS_PER_YEAR }, (_, index) => {
    const days = DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX[index] ?? [0, 0, 0, 0, 0, 0, 0];
    const total = days.reduce((sum, count) => sum + count, 0);

    return {
      days: [...days],
      total,
      week: FIRST_COMMIT_ACTIVITY_WEEK + index * SECONDS_PER_WEEK,
    };
  });
}

export function createGitHubRepositoryCommitActivityFixture(
  entries: GitHubRepositoryCommitActivityFixture = createDefaultCommitActivityEntries(),
): GitHubRepositoryCommitActivityFixture {
  return entries.map((entry) => ({
    ...entry,
    days: [...entry.days],
  }));
}

export function createRepositoryCommitActivityFixture(
  entries: GitHubRepositoryCommitActivityFixture = createDefaultCommitActivityEntries(),
): RepositoryCommitActivity {
  const weeks = entries.map((entry) => ({
    week: unixSecondsToIsoString(entry.week),
    commits: entry.total,
  }));
  const totalCommits = weeks.reduce((sum, entry) => sum + entry.commits, 0);

  return {
    totalCommits,
    weeks,
  };
}

export interface GitHubCommunityHealthFileFixture {
  url: string;
  html_url: string;
}

export interface GitHubCodeOfConductFixture {
  key: string;
  name: string;
  url: string;
  html_url: string | null;
}

export interface GitHubCommunityLicenseFixture {
  key: string;
  name: string;
  spdx_id: string | null;
  url: string | null;
  node_id: string;
  html_url?: string;
}

export interface GitHubRepositoryCommunityProfileFilesFixture {
  code_of_conduct: GitHubCodeOfConductFixture | null;
  code_of_conduct_file: GitHubCommunityHealthFileFixture | null;
  license: GitHubCommunityLicenseFixture | null;
  contributing: GitHubCommunityHealthFileFixture | null;
  readme: GitHubCommunityHealthFileFixture | null;
  issue_template: GitHubCommunityHealthFileFixture | null;
  pull_request_template: GitHubCommunityHealthFileFixture | null;
}

export interface GitHubRepositoryCommunityProfileFixture {
  health_percentage: number;
  description: string | null;
  documentation: string | null;
  files: GitHubRepositoryCommunityProfileFilesFixture;
  updated_at: string | null;
  content_reports_enabled?: boolean;
}

export interface GitHubRepositoryCommunityProfileOverrides extends Omit<
  Partial<GitHubRepositoryCommunityProfileFixture>,
  "files"
> {
  files?: Partial<GitHubRepositoryCommunityProfileFilesFixture>;
}

const DEFAULT_CODE_OF_CONDUCT = {
  key: "contributor_covenant",
  name: "Contributor Covenant",
} as const;

const COMMUNITY_HEALTH_PATHS = {
  codeOfConduct: "CODE_OF_CONDUCT.md",
  license: "LICENSE",
  contributing: "CONTRIBUTING.md",
  readme: "README.md",
  issueTemplate: ".github/ISSUE_TEMPLATE.md",
  pullRequestTemplate: ".github/PULL_REQUEST_TEMPLATE.md",
} as const;

function buildDefaultBlobUrl(path: string): string {
  return `${DEFAULT_REPOSITORY.blobUrl}/${path}`;
}

function createCommunityHealthFileFixture(path: string): GitHubCommunityHealthFileFixture {
  return {
    url: `${DEFAULT_REPOSITORY.apiUrl}/contents/${path}`,
    html_url: buildDefaultBlobUrl(path),
  };
}

export function createGitHubRepositoryCommunityProfileFixture(
  overrides: GitHubRepositoryCommunityProfileOverrides = {},
): GitHubRepositoryCommunityProfileFixture {
  const { files, ...rest } = overrides;

  return {
    health_percentage: 100,
    description: DEFAULT_REPOSITORY.description,
    documentation: DEFAULT_REPOSITORY.homepage,
    files: {
      code_of_conduct: {
        key: DEFAULT_CODE_OF_CONDUCT.key,
        name: DEFAULT_CODE_OF_CONDUCT.name,
        url: `${DEFAULT_REPOSITORY.apiUrl}/community/code_of_conduct`,
        html_url: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.codeOfConduct),
      },
      code_of_conduct_file: createCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.codeOfConduct),
      license: {
        key: DEFAULT_REPOSITORY.license.key,
        name: DEFAULT_REPOSITORY.license.name,
        spdx_id: DEFAULT_REPOSITORY.license.spdxId,
        url: DEFAULT_REPOSITORY.license.apiUrl,
        node_id: DEFAULT_REPOSITORY.license.nodeId,
        html_url: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.license),
      },
      contributing: createCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.contributing),
      readme: createCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.readme),
      issue_template: createCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.issueTemplate),
      pull_request_template: createCommunityHealthFileFixture(
        COMMUNITY_HEALTH_PATHS.pullRequestTemplate,
      ),
      ...files,
    },
    updated_at: DEFAULT_REPOSITORY.updatedAt,
    ...rest,
  };
}

export interface RepositoryHealthOverrides extends Omit<Partial<RepositoryHealth>, "files"> {
  files?: Partial<RepositoryHealthFiles>;
}

export function createRepositoryHealthFixture(
  overrides: RepositoryHealthOverrides = {},
): RepositoryHealth {
  const { files, ...rest } = overrides;

  return {
    healthPercentage: 100,
    description: DEFAULT_REPOSITORY.description,
    documentation: DEFAULT_REPOSITORY.homepage,
    updatedAt: DEFAULT_REPOSITORY.updatedAt,
    files: {
      readme: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.readme),
      contributing: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.contributing),
      issueTemplate: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.issueTemplate),
      pullRequestTemplate: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.pullRequestTemplate),
      codeOfConduct: {
        name: DEFAULT_CODE_OF_CONDUCT.name,
        url: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.codeOfConduct),
      },
      license: {
        name: DEFAULT_REPOSITORY.license.name,
        spdxId: DEFAULT_REPOSITORY.license.spdxId,
        url: buildDefaultBlobUrl(COMMUNITY_HEALTH_PATHS.license),
      },
      ...files,
    },
    ...rest,
  };
}

export interface GitHubContributorFixture {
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

export type GitHubRepositoryContributorsFixture = GitHubContributorFixture[];

const DEFAULT_CONTRIBUTIONS = 120;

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

interface ContributorSeed {
  login: string;
  id: number;
  type: string;
  contributions: number;
}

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

const DEFAULT_GITHUB_CONTRIBUTORS: GitHubRepositoryContributorsFixture =
  DEFAULT_CONTRIBUTOR_SEEDS.map((seed) => createGitHubContributorFixture(seed));

const DEFAULT_REPOSITORY_CONTRIBUTORS: RepositoryContributor[] = DEFAULT_CONTRIBUTOR_SEEDS.map(
  ({ login, id, type, contributions }) =>
    createRepositoryContributorFixture({
      username: login,
      id,
      type,
      contributions,
    }),
);

export function createGitHubRepositoryContributorsFixture(
  contributors: GitHubRepositoryContributorsFixture = DEFAULT_GITHUB_CONTRIBUTORS,
): GitHubRepositoryContributorsFixture {
  return contributors.map((contributor) => ({ ...contributor }));
}

export function createRepositoryContributorsFixture(
  contributors: RepositoryContributor[] = DEFAULT_REPOSITORY_CONTRIBUTORS,
): RepositoryContributors {
  return {
    contributors: contributors.map((contributor) => ({ ...contributor })),
  };
}

export interface GitHubNotFoundFixture {
  message: string;
  documentation_url: string;
  status: string;
}

export function createGitHubNotFoundFixture(
  overrides: Partial<GitHubNotFoundFixture> = {},
): GitHubNotFoundFixture {
  return {
    message: "Not Found",
    documentation_url: "https://docs.github.com/rest/repos/repos#get-a-repository",
    status: "404",
    ...overrides,
  };
}
