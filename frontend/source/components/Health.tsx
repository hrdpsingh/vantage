import type { RepositoryHealth } from "../../../shared/types/repository";
import { Section } from "./Section";

interface HealthProps {
  health: RepositoryHealth;
}

export function Health({ health }: HealthProps) {
  const files = [
    { name: "Readme", isPresent: health.hasReadme },
    { name: "License", isPresent: health.hasLicense },
    { name: "Contributing", isPresent: health.hasContributing },
  ];

  return (
    <Section title="Health check">
      <p className="text-2xl font-semibold text-blue-700 dark:text-blue-400">
        {health.healthPercentage}%
      </p>
      <ul className="flex flex-col gap-2">
        {files.map(({ name, isPresent }) => (
          <li key={name}>
            {name}: {isPresent ? "Present" : "Missing"}
          </li>
        ))}
      </ul>
    </Section>
  );
}
