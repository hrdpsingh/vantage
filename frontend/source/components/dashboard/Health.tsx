import { CircleCheck, CircleX, HeartPulse } from "lucide-react";
import type { RepositoryHealth } from "../../../../shared/types/repository";
import { Section } from "../Section";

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
    <Section title="Health check" icon={HeartPulse}>
      <p className="font-mono text-4xl font-semibold">
        {health.healthPercentage}%
      </p>
      <div
        aria-hidden="true"
        className="h-2 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${health.healthPercentage}%` }}
        />
      </div>
      <ul className="flex flex-col gap-3">
        {files.map(({ name, isPresent }) => (
          <li key={name} className="flex items-center justify-between gap-4">
            {name}
            <span className="flex items-center gap-1.5 rounded-full border border-border bg-elevated px-2.5 py-0.5 text-sm">
              {isPresent ? (
                <CircleCheck
                  aria-hidden="true"
                  size={16}
                  className="text-green"
                />
              ) : (
                <CircleX aria-hidden="true" size={16} className="text-red" />
              )}
              {isPresent ? "Present" : "Missing"}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
