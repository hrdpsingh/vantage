import { useId, useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { RepositoryHourlyCommits } from "../../../shared/types/repository";
import { axisStyle, tooltipStyle } from "../utilities/chart";
import { Section } from "./Section";

// GitHub numbers days from Sunday.
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface HourlyCommitsProps {
  hourlyCommits: RepositoryHourlyCommits;
}

export function HourlyCommits({ hourlyCommits }: HourlyCommitsProps) {
  const [day, setDay] = useState(0);
  const dayId = useId();
  const hours = hourlyCommits[day]?.map((commits, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    commits,
  }));

  return (
    <Section title="Hour wise commits">
      {!hours ? (
        <p>Commit statistics are not available yet.</p>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <label htmlFor={dayId}>Day</label>
            <select
              id={dayId}
              value={day}
              onChange={(event) => setDay(Number(event.target.value))}
              className="rounded border border-neutral-300 bg-white px-2 py-1 dark:border-neutral-700 dark:bg-neutral-900"
            >
              {DAYS.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <BarChart responsive data={hours} className="h-64 w-full">
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="hour" minTickGap={16} {...axisStyle} />
            <YAxis allowDecimals={false} width="auto" {...axisStyle} />
            <Tooltip
              {...tooltipStyle}
              cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }}
            />
            <Bar
              dataKey="commits"
              name="Commits"
              fill="var(--chart-accent)"
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </>
      )}
    </Section>
  );
}
