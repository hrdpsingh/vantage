import type { RepositoryOverview } from "../../../shared/types/repository";
import { Section } from "./Section";

interface OverviewProps {
  overview: RepositoryOverview;
}

export function Overview({ overview }: OverviewProps) {
  const details = [
    { label: "Stars", value: overview.stars },
    { label: "Forks", value: overview.forks },
    { label: "Open issues", value: overview.openIssues },
    { label: "Language", value: overview.language },
    { label: "Last push", value: overview.pushedAt?.slice(0, 10) },
  ];

  return (
    <Section title="Overview">
      <p className="font-medium">{overview.fullName}</p>
      {overview.description && <p>{overview.description}</p>}
      <dl className="flex flex-wrap gap-6">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-neutral-600 dark:text-neutral-400">
              {label}
            </dt>
            <dd className="font-medium">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
