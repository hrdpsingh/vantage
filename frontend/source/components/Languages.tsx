import { CodeXml } from "lucide-react";
import { Pie, PieChart, Tooltip } from "recharts";
import type { RepositoryLanguage } from "../../../shared/types/repository";
import { tooltipStyle } from "../utilities/chart";
import { Section } from "./Section";

const COLORS = [
  "var(--color-blue)",
  "var(--color-orange)",
  "var(--color-purple)",
  "var(--color-green)",
];
const OTHER_COLOR = "var(--color-muted)";

interface LanguagesProps {
  languages: RepositoryLanguage[];
}

export function Languages({ languages }: LanguagesProps) {
  const slices = languages.map((language, index) => ({
    ...language,
    fill: COLORS[index] ?? OTHER_COLOR,
  }));

  return (
    <Section title="Language breakdown" icon={CodeXml}>
      {slices.length === 0 ? (
        <p className="text-muted">No languages detected.</p>
      ) : (
        <>
          <PieChart responsive className="h-56 w-full">
            <Pie
              data={slices}
              dataKey="percentage"
              nameKey="name"
              stroke="var(--color-surface)"
              strokeWidth={2}
              animationEasing="linear"
            />
            <Tooltip
              {...tooltipStyle}
              formatter={(value) => `${String(value)}%`}
            />
          </PieChart>
          <ul className="flex flex-col gap-2 text-sm">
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
        </>
      )}
    </Section>
  );
}
