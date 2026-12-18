import { useState } from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";

import type { RepositoryCommitFrequency as RepositoryCommitFrequencyData } from "../utilities/repositoryApi";
import Card from "./Card";

interface RepositoryHourlyCommitsProps {
  commitFrequency: RepositoryCommitFrequencyData;
}

type CommitDay = RepositoryCommitFrequencyData["days"][number]["day"];

function formatDayLabel(day: CommitDay): string {
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}`;
}

export default function RepositoryHourlyCommits({ commitFrequency }: RepositoryHourlyCommitsProps) {
  const { totalCommits, days } = commitFrequency;
  const [selectedDay, setSelectedDay] = useState<CommitDay | "">(days[0]?.day ?? "");
  const activeDay = days.find((entry) => entry.day === selectedDay) ?? days[0];
  const hourlyData =
    activeDay?.hours.map((commits, hour) => ({
      hour: String(hour),
      commits,
    })) ?? [];

  return (
    <Card aria-label="Hourly commits">
      <h2>Hourly commits</h2>

      {totalCommits === 0 || !activeDay ? (
        <p>No commits found.</p>
      ) : (
        <div>
          <label htmlFor="hourly-commits-day">Day</label>
          <select
            id="hourly-commits-day"
            value={activeDay.day}
            onChange={(event) => setSelectedDay(event.target.value as CommitDay)}
          >
            {days.map((entry) => (
              <option key={entry.day} value={entry.day}>
                {formatDayLabel(entry.day)}
              </option>
            ))}
          </select>

          <BarChart width={600} height={240} data={hourlyData}>
            <XAxis dataKey="hour" />
            <YAxis />
            <Bar dataKey="commits" isAnimationActive={false} />
          </BarChart>
        </div>
      )}
    </Card>
  );
}
