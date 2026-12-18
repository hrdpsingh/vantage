import { useEffect, useRef, useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import type { RepositoryCommitFrequency as RepositoryCommitFrequencyData } from "../utilities/repositoryApi";
import Card from "./Card";

interface RepositoryHourlyCommitsProps {
  commitFrequency: RepositoryCommitFrequencyData;
}

type CommitDay = RepositoryCommitFrequencyData["days"][number]["day"];

interface HourlyDataPoint {
  hour: string;
  commits: number;
}

interface HourlyCommitsTooltipProps {
  active?: boolean;
  payload?: readonly {
    payload?: HourlyDataPoint;
  }[];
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

function useContainerWidth(defaultWidth: number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(defaultWidth);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === "undefined") {
      return;
    }

    const updateWidth = (nextWidth: number) => {
      const rounded = Math.floor(nextWidth);
      if (rounded > 0) {
        setWidth((current) => (current === rounded ? current : rounded));
      }
    };

    updateWidth(element.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      const measured = entries[0]?.contentRect.width;
      if (typeof measured === "number") {
        updateWidth(measured);
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { containerRef, width };
}

function HourlyCommitsTooltip({ active, payload }: HourlyCommitsTooltipProps) {
  const entry = payload?.[0]?.payload;

  if (!active || !entry) {
    return null;
  }

  return (
    <div className="rounded-md3-sm border border-outline-variant bg-surface-container-highest px-3 py-2 text-xs leading-4 shadow-elevation-2">
      <p className="font-medium text-on-surface tabular-nums">{formatHourRange(entry.hour)}</p>
      <p className="mt-0.5 text-on-surface-variant tabular-nums">
        {entry.commits} {entry.commits === 1 ? "commit" : "commits"}
      </p>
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
            content={<HourlyCommitsTooltip />}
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
  const [selectedDay, setSelectedDay] = useState<CommitDay | "">(days[0]?.day ?? "");
  const activeDay = days.find((entry) => entry.day === selectedDay) ?? days[0];
  const hourlyData: HourlyDataPoint[] =
    activeDay?.hours.map((commits, hour) => ({
      hour: String(hour),
      commits,
    })) ?? [];

  return (
    <Card aria-label="Hourly commits" className="flex flex-col p-6 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface">
          <Clock aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
          Hourly commits
        </h2>

        {totalCommits > 0 && activeDay && (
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
                value={activeDay.day}
                onChange={(event) => setSelectedDay(event.target.value as CommitDay)}
                className="h-9 cursor-pointer appearance-none rounded-md3-sm border border-outline bg-surface-container-lowest pr-8 pl-3 text-sm leading-5 font-medium text-on-surface transition-[border-color,outline-color,background-color] duration-150 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary"
              >
                {days.map((entry) => (
                  <option key={entry.day} value={entry.day}>
                    {formatDayLabel(entry.day)}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 h-4 w-4 text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
              />
            </div>
          </div>
        )}
      </header>

      {totalCommits === 0 || !activeDay ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2.5 rounded-md3-md border border-outline-variant/60 bg-surface-container px-6 py-10 text-center">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md3-full bg-surface-container-highest text-on-surface-variant"
          >
            <Clock className="h-5 w-5" />
          </span>
          <p className="text-sm leading-5 text-on-surface-variant">No commits found.</p>
        </div>
      ) : (
        <HourlyCommitsChart data={hourlyData} />
      )}
    </Card>
  );
}
