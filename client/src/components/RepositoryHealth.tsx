import { CircleCheck, CircleMinus, Clock, HeartPulse } from "lucide-react";

import { joinClassNames } from "../utilities/classNames";
import { formatDate } from "../utilities/formatDate";
import type { RepositoryHealth as RepositoryHealthData } from "../utilities/repositoryApi";
import { ExternalLinkButton } from "./Button";
import Card from "./Card";

interface RepositoryHealthProps {
  health: RepositoryHealthData;
}

interface HealthCheckItem {
  label: string;
  present: boolean;
  url?: string | null;
  name?: string;
  spdxId?: string | null;
}

const STATUS_BADGE_CLASSES =
  "inline-flex items-center rounded-md3-full px-2.5 py-0.5 text-xs leading-4 font-medium tracking-[0.02em]";

export default function RepositoryHealth({ health }: RepositoryHealthProps) {
  const clampedPercentage = Math.min(100, Math.max(0, health.healthPercentage));

  const items: HealthCheckItem[] = [
    {
      label: "Description",
      present: health.description !== null,
    },
    {
      label: "Documentation",
      present: health.documentation !== null,
      url: health.documentation,
    },
    {
      label: "README",
      present: health.files.readme !== null,
      url: health.files.readme,
    },
    {
      label: "Contributing",
      present: health.files.contributing !== null,
      url: health.files.contributing,
    },
    {
      label: "Issue template",
      present: health.files.issueTemplate !== null,
      url: health.files.issueTemplate,
    },
    {
      label: "Pull request template",
      present: health.files.pullRequestTemplate !== null,
      url: health.files.pullRequestTemplate,
    },
    {
      label: "Code of conduct",
      present: health.files.codeOfConduct !== null,
      name: health.files.codeOfConduct?.name,
      url: health.files.codeOfConduct?.url,
    },
    {
      label: "License",
      present: health.files.license !== null,
      name: health.files.license?.name,
      spdxId: health.files.license?.spdxId,
      url: health.files.license?.url,
    },
  ];

  return (
    <Card aria-label="Repository health" className="p-6 sm:p-8">
      <header className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface">
            <HeartPulse aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
            Repository health
          </h2>
          <p className="text-2xl leading-8 font-semibold text-on-surface tabular-nums">
            {health.healthPercentage}%
          </p>
        </div>

        <div
          aria-hidden="true"
          className="h-2 w-full overflow-hidden rounded-md3-full bg-secondary-container"
        >
          <div
            className="h-full rounded-md3-full bg-primary transition-[width] duration-250 motion-reduce:transition-none"
            style={{ width: `${clampedPercentage}%` }}
          />
        </div>
      </header>

      <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.label}
            className={joinClassNames(
              "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-md3-md border px-4 py-3.5",
              item.present
                ? "border-outline-variant/60 bg-surface-container"
                : "border-outline-variant/50 bg-surface-container-low",
            )}
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              {item.present ? (
                <CircleCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              ) : (
                <CircleMinus
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-on-surface-variant/60"
                />
              )}

              <div className="min-w-0">
                <span
                  className={joinClassNames(
                    "block text-sm leading-5 font-medium",
                    item.present ? "text-on-surface" : "text-on-surface-variant",
                  )}
                >
                  {item.label}
                </span>

                {(item.name || item.spdxId) && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {item.name && (
                      <span className="text-xs leading-4 text-on-surface-variant">{item.name}</span>
                    )}
                    {item.spdxId && (
                      <span className="inline-flex items-center rounded-md3-xs border border-outline-variant bg-surface-container-low px-1.5 py-0.5 text-[11px] leading-4 font-medium tracking-[0.02em] text-on-surface-variant">
                        {item.spdxId}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={joinClassNames(
                  STATUS_BADGE_CLASSES,
                  item.present
                    ? "bg-success-container text-on-success-container"
                    : "bg-surface-container-highest text-on-surface-variant",
                )}
              >
                {item.present ? "Present" : "Missing"}
              </span>

              {item.url && (
                <ExternalLinkButton href={item.url} variant="text" size="sm">
                  View
                </ExternalLinkButton>
              )}
            </div>
          </li>
        ))}
      </ul>

      {health.updatedAt && (
        <div className="mt-5 flex items-center gap-1.5 border-t border-outline-variant/80 pt-4 text-xs leading-4">
          <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" />
          <span className="font-medium text-on-surface-variant">Updated</span>
          <time dateTime={health.updatedAt} className="font-medium text-on-surface tabular-nums">
            {formatDate(health.updatedAt)}
          </time>
        </div>
      )}
    </Card>
  );
}
