import { useEffect, useState } from "react";

interface ResourceState<T> {
  key: string;
  data: T | null;
}

export function useRepositoryResource<T>(
  owner: string | undefined,
  repository: string | undefined,
  fetcher: (owner: string, repository: string) => Promise<T | null>,
): T | null {
  const key = owner && repository ? `${owner}/${repository}` : null;
  const [state, setState] = useState<ResourceState<T> | null>(null);

  useEffect(() => {
    if (!owner || !repository || !key) {
      return;
    }

    let cancelled = false;

    async function loadResource(repoOwner: string, repoName: string, requestKey: string) {
      const data = await fetcher(repoOwner, repoName);

      if (!cancelled) {
        setState({ key: requestKey, data });
      }
    }

    void loadResource(owner, repository, key);

    return () => {
      cancelled = true;
    };
  }, [owner, repository, key, fetcher]);

  return key !== null && state?.key === key ? state.data : null;
}
