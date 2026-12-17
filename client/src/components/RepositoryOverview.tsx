import { formatDate } from "../utilities/formatDate";
import { joinClassNames } from "../utilities/classNames";
import type { RepositoryOverview as RepositoryOverviewData } from "../utilities/repositoryApi";
import { ExternalLinkButton } from "./Button";
import Card from "./Card";

interface RepositoryOverviewProps {
  overview: RepositoryOverviewData;
}

const BADGE_CLASSES =
  "inline-flex items-center rounded-md3-full px-2.5 py-0.5 text-xs leading-4 font-medium tracking-[0.02em]";

const METADATA_CHIP_CLASSES =
  "inline-flex items-center rounded-md3-sm border border-outline-variant bg-surface-container px-3 py-1 text-xs leading-4 font-medium text-on-surface";

export default function RepositoryOverview({ overview }: RepositoryOverviewProps) {
  const metrics = [
    { label: "Stars", value: overview.stars },
    { label: "Forks", value: overview.forks },
    { label: "Watchers", value: overview.watchers },
    { label: "Open issues", value: overview.openIssues },
  ];

  const timestamps = [
    { label: "Created", value: overview.createdAt },
    { label: "Updated", value: overview.updatedAt },
    { label: "Pushed", value: overview.pushedAt },
  ];

  return (
    <Card aria-label="Repository overview" className="p-6 sm:p-8">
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
                <span
                  className={joinClassNames(
                    BADGE_CLASSES,
                    "bg-tertiary-container text-on-tertiary-container",
                  )}
                >
                  Archived
                </span>
              )}
              {overview.isFork && (
                <span
                  className={joinClassNames(
                    BADGE_CLASSES,
                    "bg-secondary-container text-on-secondary-container",
                  )}
                >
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
          <ExternalLinkButton href={overview.url}>GitHub</ExternalLinkButton>
          {overview.homepage && (
            <ExternalLinkButton href={overview.homepage} variant="outlined">
              Homepage
            </ExternalLinkButton>
          )}
        </div>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {overview.language && (
          <span className={joinClassNames(METADATA_CHIP_CLASSES, "gap-1.5")}>
            <span aria-hidden="true" className="h-2 w-2 rounded-md3-full bg-primary" />
            {overview.language}
          </span>
        )}
        {overview.license && <span className={METADATA_CHIP_CLASSES}>{overview.license}</span>}
        <span className={METADATA_CHIP_CLASSES}>{overview.defaultBranch}</span>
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
        {metrics.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5"
          >
            <dt className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
              {label}
            </dt>
            <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <dl className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-outline-variant/80 pt-4 text-xs leading-4">
        {timestamps.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-1.5">
            <dt className="font-medium text-on-surface-variant">{label}</dt>
            <dd className="font-medium text-on-surface tabular-nums">
              <time dateTime={value}>{formatDate(value)}</time>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
