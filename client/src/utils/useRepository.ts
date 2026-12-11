import { useEffect, useState } from "react";
import { fetchRepository, type RepositoryResponse } from "./api";

const MISSING_PARAMS_ERROR = "Repository owner and name are required.";
const GENERIC_FETCH_ERROR = "Unable to load repository metadata.";

export type RepositoryLoadState =
  | { status: "missing-params"; errorMessage: string }
  | { status: "loading" }
  | { status: "error"; errorMessage: string }
  | { status: "success"; data: RepositoryResponse };

type SettledRepositoryState = Extract<
  RepositoryLoadState,
  { status: "success" | "error" }
>;

interface RepositoryFetchEntry {
  key: string;
  state: SettledRepositoryState;
}

function buildRepositoryKey(
  owner?: string,
  repository?: string,
): string | null {
  return owner && repository ? `${owner}/${repository}` : null;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : GENERIC_FETCH_ERROR;
}

export function useRepository(
  owner?: string,
  repository?: string,
): RepositoryLoadState {
  const repositoryKey = buildRepositoryKey(owner, repository);
  const [fetchEntry, setFetchEntry] = useState<RepositoryFetchEntry | null>(
    null,
  );

  useEffect(() => {
    if (!owner || !repository || !repositoryKey) {
      return;
    }

    const abortController = new AbortController();

    void fetchRepository(owner, repository, abortController.signal)
      .then((data) => {
        if (!abortController.signal.aborted) {
          setFetchEntry({
            key: repositoryKey,
            state: { status: "success", data },
          });
        }
      })
      .catch((error: unknown) => {
        if (!abortController.signal.aborted) {
          setFetchEntry({
            key: repositoryKey,
            state: { status: "error", errorMessage: getErrorMessage(error) },
          });
        }
      });

    return () => {
      abortController.abort();
    };
  }, [owner, repository, repositoryKey]);

  if (!repositoryKey) {
    return { status: "missing-params", errorMessage: MISSING_PARAMS_ERROR };
  }

  if (fetchEntry?.key !== repositoryKey) {
    return { status: "loading" };
  }

  return fetchEntry.state;
}
