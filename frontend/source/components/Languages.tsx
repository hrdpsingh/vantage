import { Pie, PieChart, Tooltip } from "recharts";
import type { RepositoryLanguage } from "../../../shared/types/repository";
import { tooltipStyle } from "../utilities/chart";
import { Section } from "./Section";

const COLORS = [
  "var(--chart-share-1)",
  "var(--chart-share-2)",
  "var(--chart-share-3)",
  "var(--chart-share-4)",
];
const OTHER_COLOR = "var(--chart-share-other)";

interface LanguagesProps {
  languages: RepositoryLanguage[];
}

export function Languages({ languages }: LanguagesProps) {
  const slices = languages.map((language, index) => ({
    ...language,
    fill: COLORS[index] ?? OTHER_COLOR,
  }));

  return (
    <Section title="Language breakdown">
      {slices.length === 0 ? (
        <p>No languages detected.</p>
      ) : (
        <>
          <PieChart responsive className="h-64 w-full">
            <Pie
              data={slices}
              dataKey="percentage"
              nameKey="name"
              stroke="var(--chart-surface)"
              strokeWidth={2}
            />
            <Tooltip
              {...tooltipStyle}
              formatter={(value) => `${String(value)}%`}
            />
          </PieChart>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {slices.map(({ name, percentage, fill }) => (
              <li key={name} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-sm"
                  style={{ backgroundColor: fill }}
                />
                {name}: {percentage}%
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
