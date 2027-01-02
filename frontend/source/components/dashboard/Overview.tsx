import {
  BookMarked,
  CircleDot,
  CodeXml,
  GitFork,
  Star,
  Upload,
} from "lucide-react";
import type { RepositoryOverview } from "../../../../shared/types/repository";
import { Section } from "../Section";

interface OverviewProps {
  overview: RepositoryOverview;
}

export function Overview({ overview }: OverviewProps) {
  const details = [
    {
      label: "Stars",
      icon: Star,
      value: overview.stars.toLocaleString("en"),
    },
    {
      label: "Forks",
      icon: GitFork,
      value: overview.forks.toLocaleString("en"),
    },
    {
      label: "Open issues",
      icon: CircleDot,
      value: overview.openIssues.toLocaleString("en"),
    },
    { label: "Language", icon: CodeXml, value: overview.language },
    {
      label: "Last push",
      icon: Upload,
      value: overview.pushedAt?.slice(0, 10),
    },
  ];

  return (
    <Section title="Overview" icon={BookMarked}>
      <p className="font-serif text-3xl font-semibold wrap-anywhere">
        {overview.fullName}
      </p>
      {overview.description && (
        <p className="text-muted">{overview.description}</p>
      )}
      <dl className="flex flex-wrap gap-x-12 gap-y-6 border-t border-border pt-4">
        {details.map(({ label, icon: Icon, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-sm text-muted">
              <Icon aria-hidden="true" size={16} />
              {label}
            </dt>
            <dd className="mt-1 font-mono text-xl font-medium">
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
