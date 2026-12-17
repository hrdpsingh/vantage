import { useEffect, useState } from "react";
import { useParams } from "react-router";

import { fetchRepositoryOverview, type RepositoryOverview } from "../utilities/repositoryApi";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function Dashboard() {
  const { owner, repository } = useParams();
  const [overview, setOverview] = useState<RepositoryOverview | null>(null);

  useEffect(() => {
    if (!owner || !repository) {
      return;
    }

    let cancelled = false;

    async function loadOverview(repoOwner: string, repoName: string) {
      const data = await fetchRepositoryOverview(repoOwner, repoName);

      if (!cancelled) {
        setOverview(data);
      }
    }

    void loadOverview(owner, repository);

    return () => {
      cancelled = true;
    };
  }, [owner, repository]);

  return (
    <main className="min-h-dvh bg-surface px-4 py-8 text-on-surface sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {overview && (
          <section
            aria-label="Repository overview"
            className="rounded-md3-xl border border-outline-variant bg-surface-container-low p-6 shadow-elevation-1 sm:p-8"
          >
            <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <img
                  src={overview.ownerAvatarUrl}
                  alt={overview.owner}
                  className="h-14 w-14 shrink-0 rounded-md3-lg border border-outline-variant bg-surface-container object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl leading-8 font-semibold tracking-[-0.01em] break-words text-on-surface">
                      {overview.fullName}
                    </h1>
                    {overview.isArchived && (
                      <span className="inline-flex items-center rounded-md3-full bg-tertiary-container px-2.5 py-0.5 text-xs leading-4 font-medium tracking-[0.02em] text-on-tertiary-container">
                        Archived
                      </span>
                    )}
                    {overview.isFork && (
                      <span className="inline-flex items-center rounded-md3-full bg-secondary-container px-2.5 py-0.5 text-xs leading-4 font-medium tracking-[0.02em] text-on-secondary-container">
                        Fork
                      </span>
                    )}
                  </div>
                  {overview.description && (
                    <p className="mt-1.5 max-w-3xl text-sm leading-5 text-on-surface-variant">
                      {overview.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <a
                  href={overview.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-md3-full bg-primary px-5 text-sm leading-5 font-medium tracking-[0.01em] text-on-primary transition-[background-color,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_92%,var(--md-sys-color-on-primary))] hover:shadow-elevation-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_88%,var(--md-sys-color-on-primary))]"
                >
                  GitHub
                </a>
                {overview.homepage && (
                  <a
                    href={overview.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center rounded-md3-full border border-outline px-5 text-sm leading-5 font-medium tracking-[0.01em] text-primary transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_8%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_12%,transparent)]"
                  >
                    Homepage
                  </a>
                )}
              </div>
            </header>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {overview.language && (
                <span className="inline-flex items-center gap-1.5 rounded-md3-sm border border-outline-variant bg-surface-container px-3 py-1 text-xs leading-4 font-medium text-on-surface">
                  <span aria-hidden="true" className="h-2 w-2 rounded-md3-full bg-primary" />
                  {overview.language}
                </span>
              )}
              {overview.license && (
                <span className="inline-flex items-center rounded-md3-sm border border-outline-variant bg-surface-container px-3 py-1 text-xs leading-4 font-medium text-on-surface">
                  {overview.license}
                </span>
              )}
              <span className="inline-flex items-center rounded-md3-sm border border-outline-variant bg-surface-container px-3 py-1 text-xs leading-4 font-medium text-on-surface">
                {overview.defaultBranch}
              </span>
            </div>

            {overview.topics.length > 0 && (
              <ul className="mt-3 flex flex-wrap items-center gap-2">
                {overview.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-md3-full bg-primary-container px-3 py-1 text-xs leading-4 font-medium tracking-[0.02em] text-on-primary-container"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5">
                <dt className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
                  Stars
                </dt>
                <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
                  {overview.stars}
                </dd>
              </div>
              <div className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5">
                <dt className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
                  Forks
                </dt>
                <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
                  {overview.forks}
                </dd>
              </div>
              <div className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5">
                <dt className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
                  Watchers
                </dt>
                <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
                  {overview.watchers}
                </dd>
              </div>
              <div className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5">
                <dt className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
                  Open issues
                </dt>
                <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
                  {overview.openIssues}
                </dd>
              </div>
            </dl>

            <dl className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-outline-variant/80 pt-4 text-xs leading-4">
              <div className="flex items-center gap-1.5">
                <dt className="font-medium text-on-surface-variant">Created</dt>
                <dd className="font-medium text-on-surface tabular-nums">
                  <time dateTime={overview.createdAt}>{formatDate(overview.createdAt)}</time>
                </dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="font-medium text-on-surface-variant">Updated</dt>
                <dd className="font-medium text-on-surface tabular-nums">
                  <time dateTime={overview.updatedAt}>{formatDate(overview.updatedAt)}</time>
                </dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="font-medium text-on-surface-variant">Pushed</dt>
                <dd className="font-medium text-on-surface tabular-nums">
                  <time dateTime={overview.pushedAt}>{formatDate(overview.pushedAt)}</time>
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </main>
  );
}
