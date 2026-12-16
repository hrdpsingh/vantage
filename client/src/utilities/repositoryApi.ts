import type { components } from "../types/api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];

export async function validateRepository(owner: string, repository: string): Promise<boolean> {
  const response = await fetch(
    `/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/overview`,
  );

  return response.ok;
}

export async function fetchRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview | null> {
  const response = await fetch(
    `/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/overview`,
  );

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as RepositoryOverview;
}
