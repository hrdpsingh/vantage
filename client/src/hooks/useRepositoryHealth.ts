import { useEffect, useState } from "react";

import { fetchRepositoryHealth, type RepositoryHealth } from "../utilities/repositoryApi";

interface HealthState {
  key: string | null;
  data: RepositoryHealth | null;
}

export function useRepositoryHealth(owner?: string, repository?: string): RepositoryHealth | null {
  const key = owner && repository ? `${owner}/${repository}` : null;
  const [state, setState] = useState<HealthState>({ key: null, data: null });

  useEffect(() => {
    if (!owner || !repository || !key) {
      return;
    }

    let cancelled = false;

    async function loadHealth(repoOwner: string, repoName: string, requestKey: string) {
      const data = await fetchRepositoryHealth(repoOwner, repoName);

      if (!cancelled) {
        setState({ key: requestKey, data });
      }
    }

    void loadHealth(owner, repository, key);

    return () => {
      cancelled = true;
    };
  }, [owner, repository, key]);

  return state.key === key ? state.data : null;
}
