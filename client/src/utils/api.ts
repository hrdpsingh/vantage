import type { components } from "../types/api";

/** Summary metadata for a GitHub repository returned by the backend API. */
export type RepositoryResponse = components["schemas"]["RepositoryResponse"];

const DEFAULT_API_BASE_URL = "http://localhost:8000";
const RAW_API_BASE_URL: unknown = import.meta.env.VITE_API_BASE_URL;
const NORMALIZED_ENV_API_BASE_URL =
  typeof RAW_API_BASE_URL === "string"
    ? RAW_API_BASE_URL.trim().replace(/\/+$/, "")
    : "";
const API_BASE_URL =
  NORMALIZED_ENV_API_BASE_URL.length > 0
    ? NORMALIZED_ENV_API_BASE_URL
    : DEFAULT_API_BASE_URL;
const REPOSITORIES_ENDPOINT_PREFIX = "/repos";

/**
 * Builds the repository metadata endpoint path with URL-encoded segments
 * so special characters in owner or repository names cannot break routing.
 *
 * @param owner - GitHub username or organization name.
 * @param repository - Repository name.
 * @returns Encoded API endpoint URL for repository metadata.
 */
function buildRepositoryEndpoint(owner: string, repository: string): string {
  const encodedOwner = encodeURIComponent(owner);
  const encodedRepository = encodeURIComponent(repository);
  return `${API_BASE_URL}${REPOSITORIES_ENDPOINT_PREFIX}/${encodedOwner}/${encodedRepository}`;
}

/**
 * Fetches summary metadata for a GitHub repository from the backend API.
 *
 * @param owner - GitHub username or organization name.
 * @param repository - Repository name.
 * @param signal - Optional abort signal to cancel in-flight requests on unmount.
 * @returns Normalized repository metadata.
 */
export async function fetchRepository(
  owner: string,
  repository: string,
  signal?: AbortSignal,
): Promise<RepositoryResponse> {
  const endpoint = buildRepositoryEndpoint(owner, repository);
  const response = await fetch(endpoint, { signal });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch repository metadata (status ${String(response.status)}).`,
    );
  }

  return (await response.json()) as RepositoryResponse;
}
