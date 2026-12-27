import { Octokit } from "octokit";
import type {
  RepositoryHealth,
  RepositoryOverview,
} from "../../../../shared/types/github";

// Without this, a rate-limited request waits for the limit to reset.
const octokit = new Octokit({ throttle: { enabled: false } });

export async function getRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview> {
  const { data } = await octokit.rest.repos.get({
    owner,
    repo: repository,
  });

  return {
    owner: data.owner.login,
    repository: data.name,
    description: data.description,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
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
  };
}
