import { CodeXml } from "lucide-react";
import { Pie, PieChart, Tooltip } from "recharts";
import type { RepositoryLanguage } from "../../../../shared/types/repository";
import { tooltipStyle } from "../../utilities/chart";
import { Section } from "../Section";

// Ordered so that neighboring slices stay distinct for color-blind users.
const COLORS = [
  "var(--color-pink)",
  "var(--color-yellow)",
  "var(--color-accent)",
  "var(--color-green)",
  "var(--color-purple)",
  "var(--color-orange)",
];

interface LanguagesProps {
  languages: RepositoryLanguage[];
}

export function Languages({ languages }: LanguagesProps) {
  const slices = languages.map((language, index) => ({
    ...language,
    fill: COLORS[index],
  }));

  return (
    <Section title="Language breakdown" icon={CodeXml}>
      {slices.length === 0 ? (
        <p className="text-muted">No languages detected.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <PieChart responsive className="h-56 min-w-36 grow-4 basis-0">
            <Pie
              data={slices}
              dataKey="percentage"
              nameKey="name"
              innerRadius="75%"
              outerRadius="100%"
              cornerRadius={4}
              stroke="var(--color-surface)"
              strokeWidth={2}
              animationEasing="linear"
            />
            <Tooltip
              {...tooltipStyle}
              formatter={(value) => `${String(value)}%`}
            />
          </PieChart>
          <ul className="flex grow flex-col gap-2 text-sm">
            {slices.map(({ name, percentage, fill }) => (
              <li key={name} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ backgroundColor: fill }}
                />
                {name}
                <span className="ml-auto font-mono text-muted">
                  {percentage}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
