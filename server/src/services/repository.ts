import type { z } from "zod";
import {
  extractGitHubRateLimit,
  type GitHubClient,
  type GitHubReposClient,
  type GitHubReposEndpointData,
  type GitHubReposEndpointName,
  isGitHubNotFoundError,
} from "../config/github.ts";
import {
  type GitHubRateLimit,
  type RepositoryCommitActivity,
  type RepositoryCommitFrequency,
  type RepositoryContributors,
  type RepositoryHealth,
  type RepositoryLanguages,
  RepositoryNotFoundError,
  type RepositoryOverview,
  repositoryCommitActivitySchema,
  repositoryCommitFrequencySchema,
  repositoryContributorsSchema,
  repositoryHealthSchema,
  repositoryLanguagesSchema,
  repositoryOverviewSchema,
} from "../models/repository.ts";
import {
  mapRepositoryCommitActivity,
  mapRepositoryCommitFrequency,
  mapRepositoryContributors,
  mapRepositoryHealth,
  mapRepositoryLanguages,
  mapRepositoryOverview,
} from "./repository-mappers.ts";

export interface RepositoryQueryResult<TResult> {
  readonly data: TResult;
  readonly rateLimit?: GitHubRateLimit;
}

export type RepositoryQuery<TResult> = (
  owner: string,
  repository: string,
) => Promise<RepositoryQueryResult<TResult>>;

export interface RepositoryService {
  getOverview: RepositoryQuery<RepositoryOverview>;
  getLanguages: RepositoryQuery<RepositoryLanguages>;
  getCommitFrequency: RepositoryQuery<RepositoryCommitFrequency>;
  getCommitActivity: RepositoryQuery<RepositoryCommitActivity>;
  getHealth: RepositoryQuery<RepositoryHealth>;
  getContributors: RepositoryQuery<RepositoryContributors>;
}

async function fetchRepositoryData<TEndpoint extends GitHubReposEndpointName>(
  repos: GitHubReposClient,
  endpoint: TEndpoint,
  owner: string,
  repository: string,
): Promise<RepositoryQueryResult<GitHubReposEndpointData<TEndpoint>>> {
  try {
    const { data, headers } = await repos[endpoint]({ owner, repo: repository });
    return { data, rateLimit: extractGitHubRateLimit(headers) };
  } catch (error) {
    if (isGitHubNotFoundError(error)) {
      throw new RepositoryNotFoundError(error, extractGitHubRateLimit(error.response?.headers));
    }

    throw error;
  }
}

export function createRepositoryService(githubClient: GitHubClient): RepositoryService {
  const { repos } = githubClient.rest;

  const createOperation =
    <TEndpoint extends GitHubReposEndpointName, TResult>(
      endpoint: TEndpoint,
      mapData: (data: GitHubReposEndpointData<TEndpoint>) => TResult,
      schema: z.ZodType<TResult>,
    ): RepositoryQuery<TResult> =>
    async (owner, repository) => {
      const { data, rateLimit } = await fetchRepositoryData(repos, endpoint, owner, repository);
      return { data: schema.parse(mapData(data)), rateLimit };
    };

  return {
    getOverview: createOperation("get", mapRepositoryOverview, repositoryOverviewSchema),
    getLanguages: createOperation(
      "listLanguages",
      mapRepositoryLanguages,
      repositoryLanguagesSchema,
    ),
    getCommitFrequency: createOperation(
      "getPunchCardStats",
      mapRepositoryCommitFrequency,
      repositoryCommitFrequencySchema,
    ),
    getCommitActivity: createOperation(
      "getCommitActivityStats",
      mapRepositoryCommitActivity,
      repositoryCommitActivitySchema,
    ),
    getHealth: createOperation(
      "getCommunityProfileMetrics",
      mapRepositoryHealth,
      repositoryHealthSchema,
    ),
    getContributors: createOperation(
      "listContributors",
      mapRepositoryContributors,
      repositoryContributorsSchema,
    ),
  };
}
