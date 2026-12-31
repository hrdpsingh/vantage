import type { Octokit } from "octokit";
import type {
  RepositoryContributor,
  RepositoryHealth,
  RepositoryHourlyCommits,
  RepositoryLanguage,
  RepositoryOverview,
  RepositoryWeeklyCommits,
} from "../../../../shared/types/repository";

type Repos = Octokit["rest"]["repos"];
type GitHubData<Method extends keyof Repos> = Awaited<
  ReturnType<Repos[Method]>
>["data"];

const TOP_LANGUAGES = 5;

export function toOverview(data: GitHubData<"get">): RepositoryOverview {
  return {
    fullName: data.full_name,
    description: data.description,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    language: data.language,
    pushedAt: data.pushed_at,
  };
}

export function toHealth(
  data: GitHubData<"getCommunityProfileMetrics">,
): RepositoryHealth {
  return {
    healthPercentage: data.health_percentage,
    hasReadme: Boolean(data.files.readme),
    hasLicense: Boolean(data.files.license),
    hasContributing: Boolean(data.files.contributing),
  };
}

function sumBytes(languages: [string, number][]): number {
  return languages.reduce((sum, [, bytes]) => sum + bytes, 0);
}

export function toLanguages(
  data: GitHubData<"listLanguages">,
): RepositoryLanguage[] {
  const sorted = Object.entries(data).sort(([, a], [, b]) => b - a);
  const languages = sorted.slice(0, TOP_LANGUAGES);
  const total = sumBytes(sorted);
  const remaining = sumBytes(sorted.slice(TOP_LANGUAGES));

  if (remaining > 0) {
    languages.push(["Other", remaining]);
  }

  return languages.map(([name, bytes]) => ({
    name,
    percentage: Math.round((bytes / total) * 1000) / 10,
  }));
}

export function toContributors(
  data: GitHubData<"listContributors">,
): RepositoryContributor[] {
  // GitHub sends no content, rather than a list, for an empty repository.
  return (Array.isArray(data) ? data : []).map((contributor) => ({
    username: contributor.login!,
    avatarUrl: contributor.avatar_url!,
    profileUrl: contributor.html_url!,
    contributions: contributor.contributions,
  }));
}

export function toHourlyCommits(
  data: GitHubData<"getPunchCardStats">,
): RepositoryHourlyCommits {
  // GitHub sends no list while it is still computing statistics.
  if (!Array.isArray(data)) {
    return [];
  }

  const commits = Array.from({ length: 7 }, () => Array<number>(24).fill(0));

  for (const [day, hour, count] of data) {
    commits[day!]![hour!] = count!;
  }

  return commits;
}

export function toWeeklyCommits(
  data: GitHubData<"getCommitActivityStats">,
): RepositoryWeeklyCommits[] {
  // GitHub sends no list while it is still computing statistics.
  return (Array.isArray(data) ? data : []).map(({ week, total }) => ({
    weekStart: new Date(week * 1000).toISOString().slice(0, 10),
    commits: total,
  }));
}
