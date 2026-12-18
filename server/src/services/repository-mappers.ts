import type { GitHubReposEndpointData } from "../config/github.ts";
import {
  DAYS_OF_WEEK,
  type DailyCommitFrequency,
  HOURS_PER_DAY,
  type LanguageUsage,
  type RepositoryCommitActivity,
  type RepositoryCommitFrequency,
  type RepositoryContributor,
  type RepositoryContributors,
  type RepositoryHealth,
  type RepositoryHealthCodeOfConduct,
  type RepositoryHealthLicense,
  type RepositoryLanguages,
  type RepositoryOverview,
  type WeeklyCommitActivity,
} from "../models/repository.ts";
import { calculatePercentage, PERCENTAGE_SCALE } from "../utilities/percentage.ts";
import { unixSecondsToIsoString } from "../utilities/time.ts";

const MAX_TOP_CONTRIBUTORS = 10;
const OTHER_LANGUAGE_NAME = "Other";

type GitHubRepository = GitHubReposEndpointData<"get">;
type GitHubRepositoryLanguages = GitHubReposEndpointData<"listLanguages">;
type GitHubRepositoryPunchCard = GitHubReposEndpointData<"getPunchCardStats">;
type GitHubRepositoryCommitActivity = GitHubReposEndpointData<"getCommitActivityStats">;
type GitHubRepositoryCommunityProfile = GitHubReposEndpointData<"getCommunityProfileMetrics">;
type GitHubRepositoryContributors = GitHubReposEndpointData<"listContributors">;

type NamedGitHubContributor = GitHubRepositoryContributors[number] & {
  login: string;
};

export function mapRepositoryOverview(data: GitHubRepository): RepositoryOverview {
  return {
    name: data.name,
    fullName: data.full_name,
    owner: data.owner.login,
    ownerAvatarUrl: data.owner.avatar_url,
    description: data.description ?? null,
    url: data.html_url,
    homepage: data.homepage || null,
    language: data.language ?? null,
    topics: data.topics ?? [],
    license: data.license?.name ?? null,
    defaultBranch: data.default_branch,
    stars: data.stargazers_count,
    forks: data.forks_count,
    watchers: data.subscribers_count,
    openIssues: data.open_issues_count,
    isArchived: data.archived,
    isFork: data.fork,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    pushedAt: data.pushed_at,
  };
}

function createLanguageUsage(name: string, bytes: number, totalBytes: number): LanguageUsage {
  return {
    name,
    bytes,
    percentage: calculatePercentage(bytes, totalBytes),
  };
}

export function mapRepositoryLanguages(data: GitHubRepositoryLanguages): RepositoryLanguages {
  const entries = Object.entries(data).toSorted(([, a], [, b]) => b - a);
  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);

  const languages: LanguageUsage[] = [];
  let otherBytes = 0;

  for (const [name, bytes] of entries) {
    if (bytes * PERCENTAGE_SCALE < totalBytes) {
      otherBytes += bytes;
    } else {
      languages.push(createLanguageUsage(name, bytes, totalBytes));
    }
  }

  if (otherBytes > 0) {
    languages.push(createLanguageUsage(OTHER_LANGUAGE_NAME, otherBytes, totalBytes));
  }

  return {
    totalBytes,
    languages,
  };
}

function createDailyCommitBuckets(): DailyCommitFrequency[] {
  return DAYS_OF_WEEK.map((day) => ({
    day,
    hours: Array.from({ length: HOURS_PER_DAY }, () => 0),
  }));
}

function isValidHour(hour: number): boolean {
  return Number.isInteger(hour) && hour >= 0 && hour < HOURS_PER_DAY;
}

export function mapRepositoryCommitFrequency(
  data: GitHubRepositoryPunchCard | undefined,
): RepositoryCommitFrequency {
  const days = createDailyCommitBuckets();

  if (!Array.isArray(data)) {
    return {
      totalCommits: 0,
      days,
    };
  }

  let totalCommits = 0;

  for (const [day, hour, commits] of data) {
    const dayBucket = days[day];
    if (dayBucket && isValidHour(hour)) {
      dayBucket.hours[hour] += commits;
      totalCommits += commits;
    }
  }

  return {
    totalCommits,
    days,
  };
}

export function mapRepositoryCommitActivity(
  data: GitHubRepositoryCommitActivity | undefined,
): RepositoryCommitActivity {
  if (!Array.isArray(data)) {
    return {
      totalCommits: 0,
      weeks: [],
    };
  }

  const weeks: WeeklyCommitActivity[] = data
    .toSorted((a, b) => a.week - b.week)
    .map((entry) => ({
      week: unixSecondsToIsoString(entry.week),
      commits: entry.total,
    }));

  const totalCommits = weeks.reduce((sum, entry) => sum + entry.commits, 0);

  return {
    totalCommits,
    weeks,
  };
}

function mapCodeOfConduct(
  files: GitHubRepositoryCommunityProfile["files"],
): RepositoryHealthCodeOfConduct | null {
  if (!files.code_of_conduct) {
    return null;
  }

  return {
    name: files.code_of_conduct.name,
    url: files.code_of_conduct.html_url ?? files.code_of_conduct_file?.html_url ?? null,
  };
}

function mapHealthLicense(
  license: GitHubRepositoryCommunityProfile["files"]["license"],
): RepositoryHealthLicense | null {
  if (!license) {
    return null;
  }

  return {
    name: license.name,
    spdxId: license.spdx_id ?? null,
    url: license.html_url ?? null,
  };
}

export function mapRepositoryHealth(data: GitHubRepositoryCommunityProfile): RepositoryHealth {
  const { files } = data;

  return {
    healthPercentage: data.health_percentage,
    description: data.description ?? null,
    documentation: data.documentation ?? null,
    updatedAt: data.updated_at ?? null,
    files: {
      readme: files.readme?.html_url ?? null,
      contributing: files.contributing?.html_url ?? null,
      issueTemplate: files.issue_template?.html_url ?? null,
      pullRequestTemplate: files.pull_request_template?.html_url ?? null,
      codeOfConduct: mapCodeOfConduct(files),
      license: mapHealthLicense(files.license),
    },
  };
}

function hasContributorLogin(
  contributor: GitHubRepositoryContributors[number],
): contributor is NamedGitHubContributor {
  return typeof contributor.login === "string" && contributor.login.length > 0;
}

function mapContributor(contributor: NamedGitHubContributor): RepositoryContributor {
  return {
    username: contributor.login,
    avatarUrl: contributor.avatar_url ?? null,
    url: contributor.html_url ?? null,
    type: contributor.type,
    contributions: contributor.contributions,
  };
}

export function mapRepositoryContributors(
  data: GitHubRepositoryContributors | undefined,
): RepositoryContributors {
  if (!Array.isArray(data)) {
    return {
      contributors: [],
    };
  }

  const contributors = data
    .filter(hasContributorLogin)
    .toSorted((a, b) => b.contributions - a.contributions)
    .slice(0, MAX_TOP_CONTRIBUTORS)
    .map(mapContributor);

  return {
    contributors,
  };
}
