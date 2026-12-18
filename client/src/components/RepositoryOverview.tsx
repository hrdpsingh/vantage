import {
  Archive,
  Calendar,
  CircleDot,
  Clock,
  Code2,
  Eye,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  Scale,
  Star,
} from "lucide-react";

import type { RepositoryOverview as RepositoryOverviewData } from "../types/repository";
import { joinClassNames } from "../utilities/classNames";
import Badge from "./Badge";
import { ExternalLinkButton } from "./Button";
import Card from "./Card";
import TimestampList from "./TimestampList";

interface RepositoryOverviewProps {
  overview: RepositoryOverviewData;
}

function OverviewHeader({ overview }: RepositoryOverviewProps) {
  return (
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
              <Badge tone="tertiary">
                <Archive aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                Archived
              </Badge>
            )}
            {overview.isFork && (
              <Badge tone="secondary">
                <GitFork aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                Fork
              </Badge>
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
  );
}

function MetadataChips({ overview }: RepositoryOverviewProps) {
  const chips = [
    { key: "language", value: overview.language, Icon: Code2, iconClassName: "text-primary" },
    {
      key: "license",
      value: overview.license,
      Icon: Scale,
      iconClassName: "text-on-surface-variant",
    },
    {
      key: "defaultBranch",
      value: overview.defaultBranch,
      Icon: GitBranch,
      iconClassName: "text-on-surface-variant",
    },
  ];

  const visibleChips = chips.filter((chip): chip is (typeof chips)[number] & { value: string } =>
    Boolean(chip.value),
  );

  if (visibleChips.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {visibleChips.map(({ key, value, Icon, iconClassName }) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 rounded-md3-sm border border-outline-variant bg-surface-container px-3 py-1 text-xs leading-4 font-medium text-on-surface"
        >
          <Icon
            aria-hidden="true"
            className={joinClassNames("h-3.5 w-3.5 shrink-0", iconClassName)}
          />
          {value}
        </span>
      ))}
    </div>
  );
}

function MetricCards({ overview }: RepositoryOverviewProps) {
  const metrics = [
    { label: "Stars", value: overview.stars, Icon: Star },
    { label: "Forks", value: overview.forks, Icon: GitFork },
    { label: "Watchers", value: overview.watchers, Icon: Eye },
    { label: "Open issues", value: overview.openIssues, Icon: CircleDot },
  ];

  return (
    <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {metrics.map(({ label, value, Icon }) => (
        <div
          key={label}
          className="rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3.5"
        >
          <dt className="flex items-center gap-1.5 text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant">
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            {label}
          </dt>
          <dd className="mt-1 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function RepositoryOverview({ overview }: RepositoryOverviewProps) {
  const timestamps = [
    { label: "Created", value: overview.createdAt, Icon: Calendar },
    { label: "Updated", value: overview.updatedAt, Icon: Clock },
    { label: "Pushed", value: overview.pushedAt, Icon: GitCommitHorizontal },
  ];

  return (
    <Card aria-label="Repository overview" className="p-6 sm:p-8">
      <OverviewHeader overview={overview} />
      <MetadataChips overview={overview} />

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

      <MetricCards overview={overview} />
      <TimestampList items={timestamps} />
    </Card>
  );
}
