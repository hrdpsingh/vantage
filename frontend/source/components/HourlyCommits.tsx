import { CalendarDays, Clock } from "lucide-react";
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
  const [hasChosenDay, setHasChosenDay] = useState(false);
  const dayId = useId();
  const hours = hourlyCommits[day]?.map((commits, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    commits,
  }));

  return (
    <Section title="Hour wise commits" icon={Clock}>
      {!hours ? (
        <p className="text-muted">Commit statistics are not available yet.</p>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <label
              htmlFor={dayId}
              className="flex items-center gap-1.5 text-sm text-muted"
            >
              <CalendarDays aria-hidden="true" size={16} />
              Day
            </label>
            <select
              id={dayId}
              value={day}
              onChange={(event) => {
                setDay(Number(event.target.value));
                setHasChosenDay(true);
              }}
              className="rounded-md border border-border bg-elevated px-3 py-1.5 focus:outline-2 focus:outline-accent"
            >
              {DAYS.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <BarChart responsive data={hours} className="h-64 w-full">
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis dataKey="hour" minTickGap={16} {...axisStyle} />
            <YAxis allowDecimals={false} width="auto" {...axisStyle} />
            <Tooltip
              {...tooltipStyle}
              cursor={{ fill: "var(--color-border)", opacity: 0.5 }}
            />
            <Bar
              dataKey="commits"
              name="Commits"
              fill="var(--color-orange)"
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
              animationEasing={hasChosenDay ? "ease-out" : "linear"}
            />
          </BarChart>
        </>
      )}
    </Section>
  );
}
