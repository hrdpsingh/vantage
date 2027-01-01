import type { RepositoryDashboard } from "../../../../shared/types/repository";
import { octokit } from "../../configuration/github";
import {
  toContributors,
  toHealth,
  toHourlyCommits,
  toLanguages,
  toOverview,
  toWeeklyCommits,
} from "./mappers";

// Fails as a whole if any request fails, so a dashboard is never partial.
export async function getRepositoryDashboard(
  owner: string,
  repository: string,
): Promise<RepositoryDashboard> {
  const { repos } = octokit.rest;
  const target = { owner, repo: repository };

  const [
    overview,
    health,
    languages,
    contributors,
    hourlyCommits,
    weeklyCommits,
  ] = await Promise.all([
    repos.get(target),
    repos.getCommunityProfileMetrics(target),
    repos.listLanguages(target),
    repos.listContributors({ ...target, per_page: 10 }),
    repos.getPunchCardStats(target),
    repos.getCommitActivityStats(target),
  ]);

  return {
    overview: toOverview(overview.data),
    health: toHealth(health.data),
    languages: toLanguages(languages.data),
    contributors: toContributors(contributors.data),
    hourlyCommits: toHourlyCommits(hourlyCommits.data),
    weeklyCommits: toWeeklyCommits(weeklyCommits.data),
  };
}
