import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { fetchRepository, type RepositoryResponse } from "../utils/api";

const HOME_ROUTE = "/";
const KILOBYTES_UNIT = "KB";
const MISSING_PARAMS_ERROR = "Repository owner and name are required.";
const GENERIC_FETCH_ERROR = "Unable to load repository metadata.";

interface FetchResult {
  key: string;
  repositoryData: RepositoryResponse | null;
  errorMessage: string | null;
}

/**
 * Displays summary metadata for the selected GitHub repository after fetching
 * it from the backend API.
 */
export default function DashboardPage() {
  const { owner, repository } = useParams<{
    owner: string;
    repository: string;
  }>();

  const repositoryKey = owner && repository ? `${owner}/${repository}` : null;
  const [fetchResult, setFetchResult] = useState<FetchResult | null>(null);

  useEffect(() => {
    if (!owner || !repository || !repositoryKey) {
      return;
    }

    const abortController = new AbortController();
    const activeKey = repositoryKey;

    void fetchRepository(owner, repository, abortController.signal)
      .then((data) => {
        if (!abortController.signal.aborted) {
          setFetchResult({
            key: activeKey,
            repositoryData: data,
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
          repositoryData: null,
          errorMessage: message,
        });
      });

    return () => {
      abortController.abort();
    };
  }, [owner, repository, repositoryKey]);

  if (!repositoryKey) {
    return (
      <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <section className="w-full max-w-md rounded-3xl bg-surface-container-low p-8 border border-outline-variant">
          <p role="alert" className="text-error font-medium">
            {MISSING_PARAMS_ERROR}
          </p>
          <Link
            to={HOME_ROUTE}
            className="mt-4 inline-block rounded-full bg-primary-container px-5 py-2.5 text-sm font-medium text-on-primary-container"
          >
            Back to Search
          </Link>
        </section>
      </main>
    );
  }

  const isLoading = fetchResult?.key !== repositoryKey;

  if (isLoading) {
    return (
      <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <p role="status" className="text-base text-on-surface-variant">
          Loading repository metadata...
        </p>
      </main>
    );
  }

  if (fetchResult.errorMessage || !fetchResult.repositoryData) {
    return (
      <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <section className="w-full max-w-md rounded-3xl bg-surface-container-low p-8 border border-outline-variant">
          <p role="alert" className="text-error font-medium">
            {fetchResult.errorMessage ?? GENERIC_FETCH_ERROR}
          </p>
          <Link
            to={HOME_ROUTE}
            className="mt-4 inline-block rounded-full bg-primary-container px-5 py-2.5 text-sm font-medium text-on-primary-container"
          >
            Back to Search
          </Link>
        </section>
      </main>
    );
  }

  const { repositoryData } = fetchResult;

  return (
    <main className="min-h-screen bg-surface text-on-surface p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={repositoryData.logo}
              alt={`${repositoryData.name} avatar`}
              className="h-14 w-14 rounded-2xl border border-outline-variant object-cover"
            />
            <div>
              <h1 className="text-3xl font-medium tracking-tight text-on-surface">
                Repository Dashboard
              </h1>
              <p className="text-lg text-on-surface-variant">
                {repositoryData.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={repositoryData.repository_link}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-on-primary"
            >
              Open on GitHub
            </a>
            <Link
              to={HOME_ROUTE}
              className="rounded-full bg-surface-container-high px-5 py-2.5 text-sm font-medium text-on-surface"
            >
              New Search
            </Link>
          </div>
        </header>

        <section
          aria-label="Summary metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
            <p className="text-sm text-on-surface-variant">Stars</p>
            <p className="mt-2 text-2xl font-medium text-on-surface">
              {repositoryData.stars}
            </p>
          </article>
          <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
            <p className="text-sm text-on-surface-variant">Open Issues</p>
            <p className="mt-2 text-2xl font-medium text-on-surface">
              {repositoryData.issue_count}
            </p>
          </article>
          <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
            <p className="text-sm text-on-surface-variant">Forks</p>
            <p className="mt-2 text-2xl font-medium text-on-surface">
              {repositoryData.fork_count}
            </p>
          </article>
          <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
            <p className="text-sm text-on-surface-variant">Repository Size</p>
            <p className="mt-2 text-2xl font-medium text-on-surface">
              {repositoryData.repository_size} {KILOBYTES_UNIT}
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
