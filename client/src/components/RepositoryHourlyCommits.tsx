import { useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import { useContainerWidth } from "../hooks/useContainerWidth";
import type {
  CommitDay,
  RepositoryCommitFrequency as RepositoryCommitFrequencyData,
} from "../types/repository";
import ChartTooltip from "./ChartTooltip";
import DashboardCard from "./DashboardCard";
import EmptyState from "./EmptyState";

interface RepositoryHourlyCommitsProps {
  commitFrequency: RepositoryCommitFrequencyData;
}

interface HourlyDataPoint {
  hour: string;
  commits: number;
}

const DEFAULT_CHART_WIDTH = 460;
const CHART_HEIGHT = 240;

function formatDayLabel(day: CommitDay): string {
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}`;
}

function formatHourRange(hour: string): string {
  const padded = hour.padStart(2, "0");
  return `${padded}:00 – ${padded}:59`;
}

function renderHourlyTooltip(entry: HourlyDataPoint) {
  return (
    <>
      <p className="font-medium text-on-surface tabular-nums">{formatHourRange(entry.hour)}</p>
      <p className="mt-0.5 text-on-surface-variant tabular-nums">
        {entry.commits} {entry.commits === 1 ? "commit" : "commits"}
      </p>
    </>
  );
}

function DaySelector({
  days,
  selectedDay,
  onSelectDay,
}: {
  days: CommitDay[];
  selectedDay: CommitDay;
  onSelectDay: (day: CommitDay) => void;
}) {
  return (
    <div className="group flex items-center gap-2">
      <label
        htmlFor="hourly-commits-day"
        className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
      >
        Day
      </label>
      <div className="relative flex items-center">
        <select
          id="hourly-commits-day"
          value={selectedDay}
          onChange={(event) => onSelectDay(event.target.value as CommitDay)}
          className="h-9 cursor-pointer appearance-none rounded-md3-sm border border-outline bg-surface-container-lowest pr-8 pl-3 text-sm leading-5 font-medium text-on-surface transition-[border-color,outline-color,background-color] duration-150 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary"
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {formatDayLabel(day)}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 h-4 w-4 text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
        />
      </div>
    </div>
  );
}

function HourlyCommitsChart({ data }: { data: HourlyDataPoint[] }) {
  const { containerRef, width } = useContainerWidth(DEFAULT_CHART_WIDTH);

  return (
    <div className="mt-6 flex flex-1 flex-col justify-center rounded-md3-md border border-outline-variant/60 bg-surface-container px-3 pt-4 pb-2 sm:px-4">
      <div ref={containerRef} className="w-full overflow-hidden">
        <BarChart
          width={width}
          height={CHART_HEIGHT}
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--md-sys-color-outline-variant)"
            strokeDasharray="3 3"
            strokeOpacity={0.7}
          />
          <XAxis
            dataKey="hour"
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
            cursor={{ fill: "var(--md-sys-color-primary-container)", opacity: 0.35 }}
            content={<ChartTooltip renderContent={renderHourlyTooltip} />}
          />
          <Bar
            dataKey="commits"
            fill="var(--md-sys-color-primary)"
            radius={[4, 4, 0, 0]}
            maxBarSize={18}
            isAnimationActive={false}
          />
        </BarChart>
      </div>
    </div>
  );
}

export default function RepositoryHourlyCommits({ commitFrequency }: RepositoryHourlyCommitsProps) {
  const { totalCommits, days } = commitFrequency;
  const [selectedDay, setSelectedDay] = useState<CommitDay | null>(null);
  const activeDay = days.find((entry) => entry.day === selectedDay) ?? days[0];
  const hourlyData: HourlyDataPoint[] =
    activeDay?.hours.map((commits, hour) => ({
      hour: String(hour),
      commits,
    })) ?? [];

  return (
    <DashboardCard
      label="Hourly commits"
      title="Hourly commits"
      Icon={Clock}
      headerAction={
        totalCommits > 0 &&
        activeDay && (
          <DaySelector
            days={days.map((entry) => entry.day)}
            selectedDay={activeDay.day}
            onSelectDay={setSelectedDay}
          />
        )
      }
    >
      {totalCommits === 0 || !activeDay ? (
        <EmptyState Icon={Clock} message="No commits found." />
      ) : (
        <HourlyCommitsChart data={hourlyData} />
      )}
    </DashboardCard>
  );
}
