import { Users } from "lucide-react";
import type { RepositoryContributor } from "../../../shared/types/repository";
import { Section } from "./Section";

interface ContributorsProps {
  contributors: RepositoryContributor[];
}

export function Contributors({ contributors }: ContributorsProps) {
  return (
    <Section title="Contributors" icon={Users}>
      <ul className="grid gap-x-12 gap-y-3 sm:grid-cols-2">
        {contributors.map((contributor) => (
          <li
            key={contributor.username}
            className="flex items-center justify-between gap-4"
          >
            <a
              href={contributor.profileUrl}
              className="flex min-w-0 items-center gap-3 font-medium text-accent hover:underline"
            >
              <img
                src={contributor.avatarUrl}
                alt=""
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-full bg-border"
              />
              <span className="truncate">{contributor.username}</span>
            </a>
            <span className="shrink-0 text-sm text-muted">
              Contributions: {contributor.contributions.toLocaleString("en")}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
