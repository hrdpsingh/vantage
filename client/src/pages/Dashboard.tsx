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
      <section className="mx-auto min-h-[calc(100dvh-4rem)] max-w-6xl rounded-md3-xl border border-outline-variant bg-surface-container-low p-6 shadow-elevation-1 sm:p-8">
        {overview && (
          <div>
            <header>
              <img src={overview.ownerAvatarUrl} alt={overview.owner} />
              <h1>{overview.fullName}</h1>
              {overview.isArchived && <span>Archived</span>}
              {overview.isFork && <span>Fork</span>}
              {overview.description && <p>{overview.description}</p>}
              <div>
                <a href={overview.url} target="_blank" rel="noreferrer">
                  GitHub
                </a>
                {overview.homepage && (
                  <a href={overview.homepage} target="_blank" rel="noreferrer">
                    Homepage
                  </a>
                )}
              </div>
            </header>

            <div>
              {overview.language && <span>{overview.language}</span>}
              {overview.license && <span>{overview.license}</span>}
              <span>{overview.defaultBranch}</span>
            </div>

            {overview.topics.length > 0 && (
              <ul>
                {overview.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            )}

            <dl>
              <div>
                <dt>Stars</dt>
                <dd>{overview.stars}</dd>
              </div>
              <div>
                <dt>Forks</dt>
                <dd>{overview.forks}</dd>
              </div>
              <div>
                <dt>Watchers</dt>
                <dd>{overview.watchers}</dd>
              </div>
              <div>
                <dt>Open issues</dt>
                <dd>{overview.openIssues}</dd>
              </div>
            </dl>

            <dl>
              <div>
                <dt>Created</dt>
                <dd>
                  <time dateTime={overview.createdAt}>{formatDate(overview.createdAt)}</time>
                </dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>
                  <time dateTime={overview.updatedAt}>{formatDate(overview.updatedAt)}</time>
                </dd>
              </div>
              <div>
                <dt>Pushed</dt>
                <dd>
                  <time dateTime={overview.pushedAt}>{formatDate(overview.pushedAt)}</time>
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>
    </main>
  );
}
