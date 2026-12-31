import { useEffect, useState } from "react";
import type { RepositoryDashboard } from "../../../shared/types/repository";
import { getRepositoryDashboard } from "../services/repository";
import { getErrorMessage } from "../utilities/error";

interface DashboardState {
  dashboard: RepositoryDashboard | null;
  error: string | null;
}

export function useRepositoryDashboard(
  owner: string,
  repository: string,
): DashboardState {
  const [state, setState] = useState<DashboardState>({
    dashboard: null,
    error: null,
  });

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      let next: DashboardState;

      try {
        const dashboard = await getRepositoryDashboard(owner, repository);
        next = { dashboard, error: null };
      } catch (error) {
        next = { dashboard: null, error: getErrorMessage(error) };
      }

      // A response for a previous repository must not replace the current one.
      if (isCurrent) {
        setState(next);
      }
    }

    setState({ dashboard: null, error: null });
    void load();

    return () => {
      isCurrent = false;
    };
  }, [owner, repository]);

  return state;
}
