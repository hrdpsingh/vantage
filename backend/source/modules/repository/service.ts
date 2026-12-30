import { Octokit } from "octokit";
import type {
  RepositoryContributor,
  RepositoryDashboard,
  RepositoryHealth,
  RepositoryHourlyCommits,
  RepositoryLanguage,
  RepositoryOverview,
  RepositoryWeeklyCommits,
} from "../../../../shared/types/repository";

// Without this, a rate-limited request waits for the limit to reset.
const octokit = new Octokit({ throttle: { enabled: false } });

// Fails as a whole if any request fails, so a dashboard is never partial.
export async function getRepositoryDashboard(
  owner: string,
  repository: string,
): Promise<RepositoryDashboard> {
  const [
    overview,
    health,
    languages,
    contributors,
    hourlyCommits,
    weeklyCommits,
  ] = await Promise.all([
    getRepositoryOverview(owner, repository),
    getRepositoryHealth(owner, repository),
    getRepositoryLanguages(owner, repository),
    getRepositoryContributors(owner, repository),
    getRepositoryHourlyCommits(owner, repository),
    getRepositoryWeeklyCommits(owner, repository),
  ]);

  return {
    overview,
    health,
    languages,
    contributors,
    hourlyCommits,
    weeklyCommits,
  };
}

async function getRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview> {
  const { data } = await octokit.rest.repos.get({ owner, repo: repository });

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

async function getRepositoryHealth(
  owner: string,
  repository: string,
): Promise<RepositoryHealth> {
  const { data } = await octokit.rest.repos.getCommunityProfileMetrics({
    owner,
    repo: repository,
  });

  return {
    healthPercentage: data.health_percentage,
    hasReadme: Boolean(data.files.readme),
    hasLicense: Boolean(data.files.license),
    hasContributing: Boolean(data.files.contributing),
  };
}

async function getRepositoryLanguages(
  owner: string,
  repository: string,
): Promise<RepositoryLanguage[]> {
  const { data } = await octokit.rest.repos.listLanguages({
    owner,
    repo: repository,
  });
  const total = Object.values(data).reduce((sum, bytes) => sum + bytes, 0);

  return Object.entries(data).map(([name, bytes]) => ({
    name,
    percentage: Math.round((bytes / total) * 1000) / 10,
  }));
}

async function getRepositoryContributors(
  owner: string,
  repository: string,
): Promise<RepositoryContributor[]> {
  const { data } = await octokit.rest.repos.listContributors({
    owner,
    repo: repository,
    per_page: 10,
  });

  // GitHub sends no content, rather than a list, for an empty repository.
  return (Array.isArray(data) ? data : []).map((contributor) => ({
    username: contributor.login!,
    avatarUrl: contributor.avatar_url!,
    profileUrl: contributor.html_url!,
    contributions: contributor.contributions,
  }));
}

async function getRepositoryHourlyCommits(
  owner: string,
  repository: string,
): Promise<RepositoryHourlyCommits> {
  const { data } = await octokit.rest.repos.getPunchCardStats({
    owner,
    repo: repository,
  });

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

async function getRepositoryWeeklyCommits(
  owner: string,
  repository: string,
): Promise<RepositoryWeeklyCommits[]> {
  const { data } = await octokit.rest.repos.getCommitActivityStats({
    owner,
    repo: repository,
  });

  // GitHub sends no list while it is still computing statistics.
  return (Array.isArray(data) ? data : []).map(({ week, total }) => ({
    weekStart: new Date(week * 1000).toISOString().slice(0, 10),
    commits: total,
  }));
}
