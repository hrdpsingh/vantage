import type { components } from "../types/api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];
export type RepositoryHealth = components["schemas"]["RepositoryHealth"];

function getApiBaseUrl(): string {
  const apiUrl: unknown = import.meta.env.VITE_API_URL;
  return typeof apiUrl === "string" ? apiUrl.trim().replace(/\/+$/, "") : "";
}

function buildRepositoryUrl(owner: string, repository: string, endpoint: string): string {
  return `${getApiBaseUrl()}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/${endpoint}`;
}

async function requestRepositoryEndpoint(
  owner: string,
  repository: string,
  endpoint: string,
): Promise<Response> {
  return fetch(buildRepositoryUrl(owner, repository, endpoint));
}

async function fetchRepositoryResource<T>(
  owner: string,
  repository: string,
  endpoint: string,
): Promise<T | null> {
  try {
    const response = await requestRepositoryEndpoint(owner, repository, endpoint);

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function validateRepository(owner: string, repository: string): Promise<boolean> {
  const response = await requestRepositoryEndpoint(owner, repository, "overview");

  return response.ok;
}

export async function fetchRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview | null> {
  return fetchRepositoryResource<RepositoryOverview>(owner, repository, "overview");
}

export async function fetchRepositoryHealth(
  owner: string,
  repository: string,
): Promise<RepositoryHealth | null> {
  return fetchRepositoryResource<RepositoryHealth>(owner, repository, "health");
}
