import { Contributors } from "../components/Contributors";
import { Health } from "../components/Health";
import { HourlyCommits } from "../components/HourlyCommits";
import { Languages } from "../components/Languages";
import { Overview } from "../components/Overview";
import { WeeklyCommits } from "../components/WeeklyCommits";
import { useRepositoryDashboard } from "../hooks/use-repository-dashboard";

interface DashboardProps {
  owner: string;
  repository: string;
}

export function Dashboard({ owner, repository }: DashboardProps) {
  const { dashboard, error } = useRepositoryDashboard(owner, repository);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-8 text-neutral-900 dark:text-neutral-100">
      {error && <p role="alert">{error}</p>}
      {!dashboard && !error && <p role="status">Loading…</p>}
      {dashboard && (
        <>
          <Overview overview={dashboard.overview} />
          <Health health={dashboard.health} />
          <Contributors contributors={dashboard.contributors} />
          <Languages languages={dashboard.languages} />
          <WeeklyCommits weeklyCommits={dashboard.weeklyCommits} />
          <HourlyCommits hourlyCommits={dashboard.hourlyCommits} />
        </>
      )}
    </main>
  );
}
