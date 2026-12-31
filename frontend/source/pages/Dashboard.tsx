import { CircleAlert, LoaderCircle } from "lucide-react";
import { Contributors } from "../components/dashboard/Contributors";
import { Health } from "../components/dashboard/Health";
import { HourlyCommits } from "../components/dashboard/HourlyCommits";
import { Languages } from "../components/dashboard/Languages";
import { Overview } from "../components/dashboard/Overview";
import { WeeklyCommits } from "../components/dashboard/WeeklyCommits";
import { useRepositoryDashboard } from "../hooks/use-repository-dashboard";

interface DashboardProps {
  owner: string;
  repository: string;
}

export function Dashboard({ owner, repository }: DashboardProps) {
  const { dashboard, error } = useRepositoryDashboard(owner, repository);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {error && (
        <p
          role="alert"
          className="flex items-center justify-center gap-2 py-16"
        >
          <CircleAlert aria-hidden="true" size={20} className="text-red" />
          {error}
        </p>
      )}
      {!dashboard && !error && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 py-16 text-muted"
        >
          <LoaderCircle
            aria-hidden="true"
            size={20}
            className="animate-spin text-accent"
          />
          Loading…
        </p>
      )}
      {dashboard && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="grid grid-cols-1 lg:col-span-3">
            <Overview overview={dashboard.overview} />
          </div>
          <div className="grid grid-cols-1 lg:col-span-2">
            <WeeklyCommits weeklyCommits={dashboard.weeklyCommits} />
          </div>
          <Health health={dashboard.health} />
          <div className="grid grid-cols-1 lg:col-span-3">
            <HourlyCommits hourlyCommits={dashboard.hourlyCommits} />
          </div>
          <div className="grid grid-cols-1 gap-6 lg:col-span-3 lg:grid-cols-2">
            <Contributors contributors={dashboard.contributors} />
            <Languages languages={dashboard.languages} />
          </div>
        </div>
      )}
    </main>
  );
}
