import { ArrowUpRight, Bot, User, Users } from "lucide-react";

import type {
  Contributor,
  RepositoryContributors as RepositoryContributorsData,
} from "../types/repository";
import Badge, { type BadgeTone } from "./Badge";
import DashboardCard from "./DashboardCard";
import EmptyState from "./EmptyState";
import LinearProgress from "./LinearProgress";

interface RepositoryContributorsProps {
  contributors: RepositoryContributorsData;
}

const TYPE_BADGE_TONES: Record<string, BadgeTone> = {
  Bot: "tertiary",
  Anonymous: "neutral",
};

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
  const barWidth = maxContributions > 0 ? (contributor.contributions / maxContributions) * 100 : 0;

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
            <Badge tone={TYPE_BADGE_TONES[contributor.type] ?? "secondary"}>
              {contributor.type}
            </Badge>
          </div>

          <span className="shrink-0 text-xs leading-4 font-medium text-on-surface-variant tabular-nums">
            {contributor.contributions}{" "}
            {contributor.contributions === 1 ? "contribution" : "contributions"}
          </span>
        </div>

        <LinearProgress percentage={barWidth} size="sm" className="mt-2" />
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
    <DashboardCard label="Repository contributors" title="Contributors" Icon={Users}>
      {items.length === 0 ? (
        <EmptyState Icon={Users} message="No contributors found." />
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
    </DashboardCard>
  );
}
