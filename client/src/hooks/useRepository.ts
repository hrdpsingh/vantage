import { useEffect, useState } from "react";
import { fetchRepository, type RepositoryResponse } from "../utils/api";

const MISSING_PARAMS_ERROR = "Repository owner and name are required.";
const GENERIC_FETCH_ERROR = "Unable to load repository metadata.";

export type RepositoryLoadState =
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
  return owner && repository
    ? `${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`
    : null;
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

    const currentOwner = owner;
    const currentRepository = repository;
    const currentKey = repositoryKey;
    const abortController = new AbortController();

    async function loadRepository() {
      try {
        const data = await fetchRepository(
          currentOwner,
          currentRepository,
          abortController.signal,
        );
        if (!abortController.signal.aborted) {
          setFetchEntry({
            key: currentKey,
            state: { status: "success", data },
          });
        }
      } catch (error: unknown) {
        if (!abortController.signal.aborted) {
          setFetchEntry({
            key: currentKey,
            state: { status: "error", errorMessage: getErrorMessage(error) },
          });
        }
      }
    }

    void loadRepository();

    return () => {
      abortController.abort();
    };
  }, [owner, repository, repositoryKey]);

  if (!repositoryKey) {
    return { status: "error", errorMessage: MISSING_PARAMS_ERROR };
  }

  if (fetchEntry?.key !== repositoryKey) {
    return { status: "loading" };
  }

  return fetchEntry.state;
}
