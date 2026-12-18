import { ArrowUpRight, Bot, User, Users } from "lucide-react";

import type { RepositoryContributors as RepositoryContributorsData } from "../utilities/repositoryApi";
import Badge from "./Badge";
import Card from "./Card";

interface RepositoryContributorsProps {
  contributors: RepositoryContributorsData;
}

type Contributor = RepositoryContributorsData["contributors"][number];

function getTypeBadgeTone(type: string) {
  if (type === "Bot") {
    return "tertiary";
  }

  if (type === "Anonymous") {
    return "neutral";
  }

  return "secondary";
}

function ContributorAvatar({ contributor }: { contributor: Contributor }) {
  if (contributor.avatarUrl) {
    return (
      <img
        src={contributor.avatarUrl}
        alt={contributor.username}
        className="h-10 w-10 shrink-0 rounded-md3-full border border-outline-variant bg-surface-container-highest object-cover"
      />
    );
  }

  const FallbackIcon = contributor.type === "Bot" ? Bot : User;

  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md3-full border border-outline-variant bg-surface-container-highest text-on-surface-variant"
    >
      <FallbackIcon className="h-5 w-5" />
    </span>
  );
}

function ContributorRow({
  contributor,
  maxContributions,
}: {
  contributor: Contributor;
  maxContributions: number;
}) {
  const barWidth =
    maxContributions > 0
      ? Math.min(100, Math.max(0, (contributor.contributions / maxContributions) * 100))
      : 0;

  return (
    <li className="flex items-center gap-3.5 rounded-md3-md border border-outline-variant/60 bg-surface-container px-4 py-3">
      <ContributorAvatar contributor={contributor} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {contributor.url ? (
              <a
                href={contributor.url}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-w-0 items-center gap-1 rounded-md3-xs text-sm leading-5 font-medium break-words text-on-surface transition-colors duration-150 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {contributor.username}
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-on-surface-variant transition-colors duration-150 group-hover:text-primary"
                />
              </a>
            ) : (
              <span className="text-sm leading-5 font-medium break-words text-on-surface">
                {contributor.username}
              </span>
            )}
            <Badge tone={getTypeBadgeTone(contributor.type)}>{contributor.type}</Badge>
          </div>

          <span className="shrink-0 text-xs leading-4 font-medium text-on-surface-variant tabular-nums">
            {contributor.contributions}{" "}
            {contributor.contributions === 1 ? "contribution" : "contributions"}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="mt-2 h-1.5 w-full overflow-hidden rounded-md3-full bg-secondary-container"
        >
          <div
            className="h-full rounded-md3-full bg-primary transition-[width] duration-250 motion-reduce:transition-none"
            style={{ width: `${barWidth}%` }}
          />
        </div>
      </div>
    </li>
  );
}

export default function RepositoryContributors({ contributors }: RepositoryContributorsProps) {
  const { contributors: items } = contributors;
  const maxContributions = items.reduce(
    (max, contributor) => Math.max(max, contributor.contributions),
    0,
  );

  return (
    <Card aria-label="Repository contributors" className="flex flex-col p-6 sm:p-8">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface">
          <Users aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
          Contributors
        </h2>
      </header>

      {items.length === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2.5 rounded-md3-md border border-outline-variant/60 bg-surface-container px-6 py-10 text-center">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md3-full bg-surface-container-highest text-on-surface-variant"
          >
            <Users className="h-5 w-5" />
          </span>
          <p className="text-sm leading-5 text-on-surface-variant">No contributors found.</p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {items.map((contributor) => (
            <ContributorRow
              key={contributor.username}
              contributor={contributor}
              maxContributions={maxContributions}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
