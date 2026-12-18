import { Code2 } from "lucide-react";
import { Pie, PieChart, Tooltip } from "recharts";

import type { RepositoryLanguages as RepositoryLanguagesData } from "../utilities/repositoryApi";
import Card from "./Card";

interface RepositoryLanguagesProps {
  languages: RepositoryLanguagesData;
}

interface LanguageChartItem {
  name: string;
  bytes: number;
  percentage: number;
  fill: string;
}

interface LanguageTooltipProps {
  active?: boolean;
  payload?: readonly {
    payload?: LanguageChartItem;
  }[];
}

const CHART_COLORS = [
  "var(--md-sys-color-chart-1)",
  "var(--md-sys-color-chart-2)",
  "var(--md-sys-color-chart-3)",
  "var(--md-sys-color-chart-4)",
  "var(--md-sys-color-chart-5)",
  "var(--md-sys-color-chart-6)",
  "var(--md-sys-color-chart-7)",
  "var(--md-sys-color-chart-8)",
];

function LanguageTooltip({ active, payload }: LanguageTooltipProps) {
  const item = payload?.[0]?.payload;

  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-md3-sm border border-outline-variant bg-surface-container-highest px-3 py-2 text-xs leading-4 shadow-elevation-2">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 shrink-0 rounded-md3-full"
          style={{ backgroundColor: item.fill }}
        />
        <span className="font-medium text-on-surface">{item.name}</span>
      </div>
      <p className="mt-0.5 text-on-surface-variant tabular-nums">{item.percentage}%</p>
    </div>
  );
}

export default function RepositoryLanguages({ languages }: RepositoryLanguagesProps) {
  const chartData: LanguageChartItem[] = languages.languages.map((language, index) => ({
    ...language,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <Card aria-label="Repository languages" className="flex flex-col p-6 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface">
          <Code2 aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
          Languages
        </h2>
      </header>

      {chartData.length === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2.5 rounded-md3-md border border-outline-variant/60 bg-surface-container px-6 py-10 text-center">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md3-full bg-surface-container-highest text-on-surface-variant"
          >
            <Code2 className="h-5 w-5" />
          </span>
          <p className="text-sm leading-5 text-on-surface-variant">No languages found.</p>
        </div>
      ) : (
        <div className="mt-6 flex flex-1 flex-col items-center gap-6 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center justify-center">
            <PieChart width={200} height={200}>
              <Pie
                data={chartData}
                dataKey="bytes"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={chartData.length > 1 ? 2 : 0}
                cornerRadius={4}
                stroke="var(--md-sys-color-surface-container-low)"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Tooltip content={<LanguageTooltip />} />
            </PieChart>
          </div>

          <ul className="flex w-full min-w-0 flex-1 flex-col gap-2">
            {chartData.map((language) => (
              <li
                key={language.name}
                className="flex items-center justify-between gap-3 rounded-md3-md border border-outline-variant/60 bg-surface-container px-3.5 py-2.5"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-md3-full"
                    style={{ backgroundColor: language.fill }}
                  />
                  <span className="truncate text-sm leading-5 font-medium text-on-surface">
                    {language.name}
                  </span>
                </span>
                <span className="shrink-0 text-sm leading-5 font-medium text-on-surface-variant tabular-nums">
                  {language.percentage}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
