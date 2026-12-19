import { Octokit, RequestError } from "octokit";
import type { GitHubRateLimit } from "../models/repository.ts";
import {
  RATE_LIMIT_LIMIT_HEADER,
  RATE_LIMIT_REMAINING_HEADER,
} from "../utilities/rate-limit-headers.ts";

const RATE_LIMIT_LIMIT_HEADER_KEY = RATE_LIMIT_LIMIT_HEADER.toLowerCase();
const RATE_LIMIT_REMAINING_HEADER_KEY = RATE_LIMIT_REMAINING_HEADER.toLowerCase();
const NON_NEGATIVE_INTEGER_PATTERN = /^\d+$/;

type GitHubRepositoryParams = {
  owner: string;
  repo: string;
};

type OctokitRepos = Octokit["rest"]["repos"];

export type GitHubResponseHeaders = Record<string, string | number | undefined>;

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
  ) => Promise<{ data: GitHubReposEndpointData<K>; headers?: GitHubResponseHeaders }>;
};

export interface GitHubClient {
  rest: {
    repos: GitHubReposClient;
  };
}

export function createGitHubClient(): GitHubClient {
  return new Octokit();
}

export function isGitHubNotFoundError(error: unknown): error is RequestError {
  return error instanceof RequestError && error.status === 404;
}

function parseRateLimitHeader(value: string | number | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = String(value).trim();
  return NON_NEGATIVE_INTEGER_PATTERN.test(normalized) ? normalized : undefined;
}

export function extractGitHubRateLimit(
  headers: GitHubResponseHeaders | undefined,
): GitHubRateLimit | undefined {
  if (!headers) {
    return undefined;
  }

  const limit = parseRateLimitHeader(headers[RATE_LIMIT_LIMIT_HEADER_KEY]);
  const remaining = parseRateLimitHeader(headers[RATE_LIMIT_REMAINING_HEADER_KEY]);

  if (limit === undefined || remaining === undefined) {
    return undefined;
  }

  return { limit, remaining };
}
