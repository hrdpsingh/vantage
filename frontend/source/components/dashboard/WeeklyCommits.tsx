import { ChartSpline } from "lucide-react";
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RepositoryWeeklyCommits } from "../../../../shared/types/repository";
import { axisStyle, tooltipStyle } from "../../utilities/chart";
import { Section } from "../Section";

interface WeeklyCommitsProps {
  weeklyCommits: RepositoryWeeklyCommits[];
}

export function WeeklyCommits({ weeklyCommits }: WeeklyCommitsProps) {
  const gradientId = useId();

  return (
    <Section title="Past year commits" icon={ChartSpline}>
      {weeklyCommits.length === 0 ? (
        <p className="text-muted">Commit statistics are not available yet.</p>
      ) : (
        <AreaChart responsive data={weeklyCommits} className="h-64 w-full">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-purple)"
                stopOpacity={0.4}
              />
              <stop
                offset="100%"
                stopColor="var(--color-purple)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis dataKey="weekStart" minTickGap={24} {...axisStyle} />
          <YAxis allowDecimals={false} width="auto" {...axisStyle} />
          <Tooltip {...tooltipStyle} />
          <Area
            type="monotone"
            dataKey="commits"
            name="Commits"
            stroke="var(--color-purple)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            fillOpacity={1}
            animationEasing="linear"
          />
        </AreaChart>
      )}
    </Section>
  );
}
