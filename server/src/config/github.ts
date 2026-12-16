import { Octokit, RequestError } from "octokit";

type GitHubRepositoryParams = {
  owner: string;
  repo: string;
};

type OctokitRepos = Octokit["rest"]["repos"];

export type GitHubReposEndpointName =
  | "get"
  | "getCommitActivityStats"
  | "getCommunityProfileMetrics"
  | "getPunchCardStats"
  | "listContributors"
  | "listLanguages";

export type GitHubReposEndpointData<T extends GitHubReposEndpointName> = Awaited<
  ReturnType<OctokitRepos[T]>
>["data"];

export type GitHubReposClient = {
  [K in GitHubReposEndpointName]: (
    params: GitHubRepositoryParams,
  ) => Promise<{ data: GitHubReposEndpointData<K> }>;
};

export interface GitHubClient {
  rest: {
    repos: GitHubReposClient;
  };
}

export function createGitHubClient(): GitHubClient {
  return new Octokit();
}

export function isGitHubNotFoundError(error: unknown): boolean {
  return error instanceof RequestError && error.status === 404;
}
