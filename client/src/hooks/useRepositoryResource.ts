import { useEffect, useState } from "react";

import {
  fetchRepositoryResource,
  type RepositoryResourceKey,
  type RepositoryResourceMap,
} from "../utilities/repositoryApi";

interface ResourceState<T> {
  key: string;
  data: T | null;
}

export function useRepositoryResource<K extends RepositoryResourceKey>(
  owner: string | undefined,
  repository: string | undefined,
  resource: K,
): RepositoryResourceMap[K] | null {
  const key = owner && repository ? `${owner}/${repository}/${resource}` : null;
  const [state, setState] = useState<ResourceState<RepositoryResourceMap[K]> | null>(null);

  useEffect(() => {
    if (!owner || !repository) {
      return;
    }

    const requestKey = `${owner}/${repository}/${resource}`;
    let cancelled = false;

    async function loadResource(repoOwner: string, repoName: string) {
      const data = await fetchRepositoryResource(repoOwner, repoName, resource);

      if (!cancelled) {
        setState({ key: requestKey, data });
      }
    }

    void loadResource(owner, repository);

    return () => {
      cancelled = true;
    };
  }, [owner, repository, resource]);

  return key !== null && state?.key === key ? state.data : null;
}
