import { useEffect, useState } from "react";
import { fetchRepository, type RepositoryResponse } from "./api";

const MISSING_PARAMS_ERROR = "Repository owner and name are required.";
const GENERIC_FETCH_ERROR = "Unable to load repository metadata.";

/**
 * Discriminated union representing the loading lifecycle of repository metadata.
 */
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

/**
 * Builds a stable cache key for a repository route pair.
 *
 * @param owner - GitHub username or organization name.
 * @param repository - Repository name.
 * @returns Combined repository key, or null when either segment is missing.
 */
function buildRepositoryKey(
  owner?: string,
  repository?: string,
): string | null {
  return owner && repository ? `${owner}/${repository}` : null;
}

/**
 * Extracts a user-facing error message from an unknown rejection value.
 *
 * @param error - Unknown error caught from a failed fetch.
 * @returns Error message string.
 */
function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : GENERIC_FETCH_ERROR;
}

/**
 * Fetches summary metadata for a GitHub repository and tracks its loading,
 * error, and success states with automatic request cancellation on unmount
 * or parameter change.
 *
 * @param owner - GitHub username or organization name from route parameters.
 * @param repository - Repository name from route parameters.
 * @returns Current repository loading state.
 */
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
