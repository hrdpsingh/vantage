import type { components } from "../types/api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];
export type RepositoryHealth = components["schemas"]["RepositoryHealth"];
export type RepositoryContributors = components["schemas"]["RepositoryContributors"];
export type RepositoryLanguages = components["schemas"]["RepositoryLanguages"];
export type RepositoryCommitFrequency = components["schemas"]["RepositoryCommitFrequency"];

function getApiBaseUrl(): string {
  const apiUrl: unknown = import.meta.env.VITE_API_URL;
  return typeof apiUrl === "string" ? apiUrl.trim().replace(/\/+$/, "") : "";
}

async function requestRepositoryEndpoint(
  owner: string,
  repository: string,
  endpoint: string,
): Promise<Response> {
  return fetch(
    `${getApiBaseUrl()}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/${endpoint}`,
  );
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

export async function fetchRepositoryContributors(
  owner: string,
  repository: string,
): Promise<RepositoryContributors | null> {
  return fetchRepositoryResource<RepositoryContributors>(owner, repository, "contributors");
}

export async function fetchRepositoryLanguages(
  owner: string,
  repository: string,
): Promise<RepositoryLanguages | null> {
  return fetchRepositoryResource<RepositoryLanguages>(owner, repository, "languages");
}

export async function fetchRepositoryCommitFrequency(
  owner: string,
  repository: string,
): Promise<RepositoryCommitFrequency | null> {
  return fetchRepositoryResource<RepositoryCommitFrequency>(owner, repository, "commits/frequency");
}
