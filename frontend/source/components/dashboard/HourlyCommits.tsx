import { CalendarDays, ChevronDown, Clock } from "lucide-react";
import { useId, useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { RepositoryHourlyCommits } from "../../../../shared/types/repository";
import { axisStyle, tooltipStyle } from "../../utilities/chart";
import { Section } from "../Section";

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
            <div className="relative">
              <select
                id={dayId}
                value={day}
                onChange={(event) => {
                  setDay(Number(event.target.value));
                  setHasChosenDay(true);
                }}
                className="select cursor-pointer rounded-md border border-border bg-elevated py-1.5 pr-9 pl-3 text-sm font-medium transition-colors ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-accent"
              >
                {DAYS.map((name, index) => (
                  <option key={name} value={index}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                size={16}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
          <BarChart responsive data={hours} className="h-64 w-full">
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis dataKey="hour" minTickGap={16} {...axisStyle} />
            <YAxis allowDecimals={false} width="auto" {...axisStyle} />
            <Tooltip
              {...tooltipStyle}
              cursor={{
                fill: "var(--color-border)",
                opacity: 0.5,
              }}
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
