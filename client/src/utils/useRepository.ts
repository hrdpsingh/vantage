import { useEffect, useState } from "react";
import { fetchRepository, type RepositoryResponse } from "./api";

const MISSING_PARAMS_ERROR = "Repository owner and name are required.";
const GENERIC_FETCH_ERROR = "Unable to load repository metadata.";

interface FetchResult {
  key: string;
  data: RepositoryResponse | null;
  errorMessage: string | null;
}

/**
 * Discriminated union representing the loading lifecycle of repository metadata.
 */
export type RepositoryLoadState =
  | { status: "missing-params"; errorMessage: string }
  | { status: "loading" }
  | { status: "error"; errorMessage: string }
  | { status: "success"; data: RepositoryResponse };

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
  const repositoryKey = owner && repository ? `${owner}/${repository}` : null;
  const [fetchResult, setFetchResult] = useState<FetchResult | null>(null);

  useEffect(() => {
    if (!owner || !repository) {
      return;
    }

    const abortController = new AbortController();
    const activeKey = `${owner}/${repository}`;

    void fetchRepository(owner, repository, abortController.signal)
      .then((data) => {
        if (!abortController.signal.aborted) {
          setFetchResult({
            key: activeKey,
            data,
            errorMessage: null,
          });
        }
      })
      .catch((error: unknown) => {
        if (abortController.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error ? error.message : GENERIC_FETCH_ERROR;
        setFetchResult({
          key: activeKey,
          data: null,
          errorMessage: message,
        });
      });

    return () => {
      abortController.abort();
    };
  }, [owner, repository]);

  if (!repositoryKey) {
    return { status: "missing-params", errorMessage: MISSING_PARAMS_ERROR };
  }

  if (fetchResult?.key !== repositoryKey) {
    return { status: "loading" };
  }

  if (fetchResult.errorMessage || !fetchResult.data) {
    return {
      status: "error",
      errorMessage: fetchResult.errorMessage ?? GENERIC_FETCH_ERROR,
    };
  }

  return { status: "success", data: fetchResult.data };
}
