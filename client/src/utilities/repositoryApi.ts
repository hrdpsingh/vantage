import type { components } from "../types/api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];

function getApiBaseUrl(): string {
  const apiUrl: unknown = import.meta.env.VITE_API_URL;
  return typeof apiUrl === "string" ? apiUrl.trim().replace(/\/+$/, "") : "";
}

function buildRepositoryOverviewUrl(owner: string, repository: string): string {
  return `${getApiBaseUrl()}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/overview`;
}

export async function validateRepository(owner: string, repository: string): Promise<boolean> {
  const response = await fetch(buildRepositoryOverviewUrl(owner, repository));

  return response.ok;
}

export async function fetchRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview | null> {
  const response = await fetch(buildRepositoryOverviewUrl(owner, repository));

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as RepositoryOverview;
}
