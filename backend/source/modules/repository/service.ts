import { Octokit } from "octokit";
import type {
  RepositoryHealth,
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
