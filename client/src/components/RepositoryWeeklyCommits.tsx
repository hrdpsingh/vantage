import { useId } from "react";
import { Activity } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import { useContainerWidth } from "../hooks/useContainerWidth";
import type { RepositoryCommitActivity as RepositoryCommitActivityData } from "../types/repository";
import { formatDate } from "../utilities/formatDate";
import ChartTooltip from "./ChartTooltip";
import DashboardCard from "./DashboardCard";
import EmptyState from "./EmptyState";

interface RepositoryWeeklyCommitsProps {
  commitActivity: RepositoryCommitActivityData;
}

type WeeklyDataPoint = RepositoryCommitActivityData["weeks"][number];

const DEFAULT_CHART_WIDTH = 960;
const CHART_HEIGHT = 240;

function renderWeeklyTooltip(entry: WeeklyDataPoint) {
  return (
    <>
      <p className="font-medium text-on-surface tabular-nums">{formatDate(entry.week)}</p>
      <p className="mt-0.5 text-on-surface-variant tabular-nums">
        {entry.commits} {entry.commits === 1 ? "commit" : "commits"}
      </p>
    </>
  );
}

function WeeklyCommitsChart({ data }: { data: WeeklyDataPoint[] }) {
  const { containerRef, width } = useContainerWidth(DEFAULT_CHART_WIDTH);
  const gradientId = useId();

  return (
    <div className="mt-6 flex flex-1 flex-col justify-center rounded-md3-md border border-outline-variant/60 bg-surface-container px-3 pt-4 pb-2 sm:px-4">
      <div ref={containerRef} className="w-full overflow-hidden">
        <AreaChart
          width={width}
          height={CHART_HEIGHT}
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--md-sys-color-chart-weekly-commits)"
                stopOpacity={0.32}
              />
              <stop
                offset="100%"
                stopColor="var(--md-sys-color-chart-weekly-commits)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="var(--md-sys-color-outline-variant)"
            strokeDasharray="3 3"
            strokeOpacity={0.7}
          />
          <XAxis
            dataKey="week"
            tickFormatter={formatDate}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--md-sys-color-on-surface-variant)", fontSize: 11 }}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--md-sys-color-on-surface-variant)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{
              stroke: "var(--md-sys-color-chart-weekly-commits)",
              strokeOpacity: 0.35,
              strokeWidth: 1,
            }}
            content={<ChartTooltip renderContent={renderWeeklyTooltip} />}
          />
          <Area
            type="monotone"
            dataKey="commits"
            stroke="var(--md-sys-color-chart-weekly-commits)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            fillOpacity={1}
            dot={false}
            activeDot={{
              r: 4,
              fill: "var(--md-sys-color-chart-weekly-commits)",
              stroke: "var(--md-sys-color-surface-container)",
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </div>
    </div>
  );
}

export default function RepositoryWeeklyCommits({ commitActivity }: RepositoryWeeklyCommitsProps) {
  const { totalCommits, weeks } = commitActivity;
  const hasCommits = totalCommits > 0 && weeks.some((entry) => entry.commits > 0);

  return (
    <DashboardCard label="Weekly commits" title="Weekly commits" Icon={Activity}>
      {hasCommits ? (
        <WeeklyCommitsChart data={weeks} />
      ) : (
        <EmptyState Icon={Activity} message="No commits found." />
      )}
    </DashboardCard>
  );
}
