import { CircleCheck, CircleMinus, Clock, HeartPulse } from "lucide-react";

import type { RepositoryHealth as RepositoryHealthData } from "../types/repository";
import { joinClassNames } from "../utilities/classNames";
import Badge from "./Badge";
import { ExternalLinkButton } from "./Button";
import DashboardCard from "./DashboardCard";
import LinearProgress from "./LinearProgress";
import TimestampList from "./TimestampList";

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

function buildHealthCheckItems(health: RepositoryHealthData): HealthCheckItem[] {
  const { files } = health;
  const linkChecks: [string, string | null][] = [
    ["Documentation", health.documentation],
    ["README", files.readme],
    ["Contributing", files.contributing],
    ["Issue template", files.issueTemplate],
    ["Pull request template", files.pullRequestTemplate],
  ];

  return [
    { label: "Description", present: health.description !== null },
    ...linkChecks.map(([label, url]) => ({ label, present: url !== null, url })),
    {
      label: "Code of conduct",
      present: files.codeOfConduct !== null,
      name: files.codeOfConduct?.name,
      url: files.codeOfConduct?.url,
    },
    {
      label: "License",
      present: files.license !== null,
      name: files.license?.name,
      spdxId: files.license?.spdxId,
      url: files.license?.url,
    },
  ];
}

function HealthCheckRow({ item }: { item: HealthCheckItem }) {
  return (
    <li
      className={joinClassNames(
        "flex min-h-[3.25rem] flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-md3-md border px-4 py-2.5",
        item.present
          ? "border-outline-variant/60 bg-surface-container"
          : "border-outline-variant/50 bg-surface-container-low",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {item.present ? (
          <CircleCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-success" />
        ) : (
          <CircleMinus aria-hidden="true" className="h-5 w-5 shrink-0 text-on-surface-variant/60" />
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
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              {item.name && (
                <span className="text-xs leading-4 break-words text-on-surface-variant">
                  {item.name}
                </span>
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
        <Badge tone={item.present ? "success" : "neutral"}>
          {item.present ? "Present" : "Missing"}
        </Badge>

        {item.url && (
          <ExternalLinkButton href={item.url} variant="text" size="sm">
            View
          </ExternalLinkButton>
        )}
      </div>
    </li>
  );
}

export default function RepositoryHealth({ health }: RepositoryHealthProps) {
  const items = buildHealthCheckItems(health);

  return (
    <DashboardCard
      label="Repository health"
      title="Repository health"
      Icon={HeartPulse}
      headerAction={
        <p className="shrink-0 text-2xl leading-8 font-semibold text-on-surface tabular-nums">
          {health.healthPercentage}%
        </p>
      }
      headerContent={<LinearProgress percentage={health.healthPercentage} />}
    >
      <ul className="mt-6 flex flex-col gap-2.5">
        {items.map((item) => (
          <HealthCheckRow key={item.label} item={item} />
        ))}
      </ul>

      {health.updatedAt && (
        <div className="mt-auto">
          <TimestampList items={[{ label: "Updated", value: health.updatedAt, Icon: Clock }]} />
        </div>
      )}
    </DashboardCard>
  );
}
