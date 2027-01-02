import { Users } from "lucide-react";
import type { RepositoryContributor } from "../../../../shared/types/repository";
import { Section } from "../Section";

interface ContributorsProps {
  contributors: RepositoryContributor[];
}

export function Contributors({ contributors }: ContributorsProps) {
  return (
    <Section title="Contributors" icon={Users}>
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {contributors.map((contributor) => (
          <li key={contributor.username} className="flex items-center gap-3">
            <img
              src={contributor.avatarUrl}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-full bg-border"
            />
            <div className="flex min-w-0 flex-col">
              <a
                href={contributor.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-medium text-accent hover:underline"
              >
                {contributor.username}
              </a>
              <span className="text-sm text-muted">
                Contributions: {contributor.contributions.toLocaleString("en")}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
