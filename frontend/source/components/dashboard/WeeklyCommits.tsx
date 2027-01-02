import { ChartSpline } from "lucide-react";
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
  return (
    <Section title="Past year commits" icon={ChartSpline}>
      {weeklyCommits.length === 0 ? (
        <p className="text-muted">Commit statistics are not available yet.</p>
      ) : (
        <AreaChart responsive data={weeklyCommits} className="h-64 w-full">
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
            fill="var(--color-purple)"
            fillOpacity={0.2}
            animationEasing="linear"
          />
        </AreaChart>
      )}
    </Section>
  );
}
