import { useEffect, useState } from "react";

import { fetchRepositoryOverview, type RepositoryOverview } from "../utilities/repositoryApi";

interface OverviewState {
  key: string | null;
  data: RepositoryOverview | null;
}

export function useRepositoryOverview(
  owner?: string,
  repository?: string,
): RepositoryOverview | null {
  const key = owner && repository ? `${owner}/${repository}` : null;
  const [state, setState] = useState<OverviewState>({ key: null, data: null });

  useEffect(() => {
    if (!owner || !repository || !key) {
      return;
    }

    let cancelled = false;

    async function loadOverview(repoOwner: string, repoName: string, requestKey: string) {
      const data = await fetchRepositoryOverview(repoOwner, repoName);

      if (!cancelled) {
        setState({ key: requestKey, data });
      }
    }

    void loadOverview(owner, repository, key);

    return () => {
      cancelled = true;
    };
  }, [owner, repository, key]);

  return state.key === key ? state.data : null;
}
