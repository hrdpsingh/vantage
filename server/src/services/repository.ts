import type { z } from "zod";
import {
  type GitHubClient,
  type GitHubReposClient,
  type GitHubReposEndpointData,
  type GitHubReposEndpointName,
  isGitHubNotFoundError,
} from "../config/github.ts";
import {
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

export type RepositoryQuery<TResult> = (owner: string, repository: string) => Promise<TResult>;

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
): Promise<GitHubReposEndpointData<TEndpoint>> {
  try {
    const { data } = await repos[endpoint]({ owner, repo: repository });
    return data;
  } catch (error) {
    if (isGitHubNotFoundError(error)) {
      throw new RepositoryNotFoundError(error);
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
      const data = await fetchRepositoryData(repos, endpoint, owner, repository);
      return schema.parse(mapData(data));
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
