import type {
  RepositoryCommitActivity,
  RepositoryCommitFrequency,
  RepositoryContributors,
  RepositoryHealth,
  RepositoryLanguages,
  RepositoryOverview,
} from "../types/repository";

export interface RepositoryResourceMap {
  overview: RepositoryOverview;
  health: RepositoryHealth;
  contributors: RepositoryContributors;
  languages: RepositoryLanguages;
  commitFrequency: RepositoryCommitFrequency;
  commitActivity: RepositoryCommitActivity;
}

export type RepositoryResourceKey = keyof RepositoryResourceMap;

const RESOURCE_ENDPOINTS: Record<RepositoryResourceKey, string> = {
  overview: "overview",
  health: "health",
  contributors: "contributors",
  languages: "languages",
  commitFrequency: "commits/frequency",
  commitActivity: "commits/activity",
};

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

export async function validateRepository(owner: string, repository: string): Promise<boolean> {
  const response = await requestRepositoryEndpoint(owner, repository, RESOURCE_ENDPOINTS.overview);

  return response.ok;
}

export async function fetchRepositoryResource<K extends RepositoryResourceKey>(
  owner: string,
  repository: string,
  resource: K,
): Promise<RepositoryResourceMap[K] | null> {
  try {
    const response = await requestRepositoryEndpoint(
      owner,
      repository,
      RESOURCE_ENDPOINTS[resource],
    );

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as RepositoryResourceMap[K];
  } catch {
    return null;
  }
}
