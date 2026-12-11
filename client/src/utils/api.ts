import type { components } from "../types/api";

export type RepositoryResponse = components["schemas"]["RepositoryResponse"];

const DEFAULT_API_BASE_URL = "http://localhost:8000";
const REPOSITORIES_ENDPOINT_PREFIX = "/repos";

function resolveApiBaseUrl(rawBaseUrl: unknown): string {
  if (typeof rawBaseUrl !== "string") {
    return DEFAULT_API_BASE_URL;
  }

  const normalized = rawBaseUrl.trim().replace(/\/+$/, "");
  return normalized.length > 0 ? normalized : DEFAULT_API_BASE_URL;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

function buildRepositoryEndpoint(owner: string, repository: string): string {
  const encodedOwner = encodeURIComponent(owner);
  const encodedRepository = encodeURIComponent(repository);
  return `${API_BASE_URL}${REPOSITORIES_ENDPOINT_PREFIX}/${encodedOwner}/${encodedRepository}`;
}

async function fetchJson<T>(
  endpoint: string,
  resourceName: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(endpoint, { signal });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${resourceName} (status ${String(response.status)}).`,
    );
  }

  return (await response.json()) as T;
}

export function fetchRepository(
  owner: string,
  repository: string,
  signal?: AbortSignal,
): Promise<RepositoryResponse> {
  const endpoint = buildRepositoryEndpoint(owner, repository);
  return fetchJson<RepositoryResponse>(endpoint, "repository metadata", signal);
}
