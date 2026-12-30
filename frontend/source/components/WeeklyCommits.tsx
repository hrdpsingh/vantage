import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RepositoryWeeklyCommits } from "../../../shared/types/repository";
import { axisStyle, tooltipStyle } from "../utilities/chart";
import { Section } from "./Section";

interface WeeklyCommitsProps {
  weeklyCommits: RepositoryWeeklyCommits[];
}

export function WeeklyCommits({ weeklyCommits }: WeeklyCommitsProps) {
  return (
    <Section title="Past year commits">
      {weeklyCommits.length === 0 ? (
        <p>Commit statistics are not available yet.</p>
      ) : (
        <LineChart responsive data={weeklyCommits} className="h-64 w-full">
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis dataKey="weekStart" minTickGap={24} {...axisStyle} />
          <YAxis allowDecimals={false} width="auto" {...axisStyle} />
          <Tooltip {...tooltipStyle} />
          <Line
            type="monotone"
            dataKey="commits"
            name="Commits"
            stroke="var(--chart-accent)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      )}
    </Section>
  );
}
