import type { RepositoryContributor } from "../../../shared/types/repository";
import { Section } from "./Section";

interface ContributorsProps {
  contributors: RepositoryContributor[];
}

export function Contributors({ contributors }: ContributorsProps) {
  return (
    <Section title="Contributors">
      <ul className="flex flex-col gap-3">
        {contributors.map((contributor) => (
          <li
            key={contributor.username}
            className="flex items-center justify-between gap-4"
          >
            <a
              href={contributor.profileUrl}
              className="flex items-center gap-3 text-blue-700 hover:underline dark:text-blue-400"
            >
              <img
                src={contributor.avatarUrl}
                alt=""
                width={32}
                height={32}
                className="rounded-full"
              />
              {contributor.username}
            </a>
            <span>Contributions: {contributor.contributions}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
