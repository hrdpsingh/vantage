import { Octokit } from "octokit";
import type {
  RepositoryContributor,
  RepositoryHealth,
  RepositoryLanguage,
  RepositoryOverview,
} from "../../../../shared/types/repository";

// Without this, a rate-limited request waits for the limit to reset.
const octokit = new Octokit({ throttle: { enabled: false } });

export async function getRepositoryOverview(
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

export async function getRepositoryHealth(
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

export async function getRepositoryLanguages(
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

export async function getRepositoryContributors(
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
