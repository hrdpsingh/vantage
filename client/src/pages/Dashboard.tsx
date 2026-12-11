import { Link, useParams } from "react-router";
import CenteredPage from "../components/CenteredPage";
import MetricCard, { type MetricCardProps } from "../components/MetricCard";
import RepositoryHeader from "../components/RepositoryHeader";
import type { RepositoryResponse } from "../utils/api";
import { HOME_ROUTE, type DashboardRouteParams } from "../utils/routes";
import { useRepository } from "../utils/useRepository";

const KILOBYTES_UNIT = "KB";

function buildSummaryMetrics(
  repository: RepositoryResponse,
): MetricCardProps[] {
  return [
    { label: "Stars", value: repository.stars },
    { label: "Open Issues", value: repository.issue_count },
    { label: "Forks", value: repository.fork_count },
    {
      label: "Repository Size",
      value: `${String(repository.repository_size)} ${KILOBYTES_UNIT}`,
    },
  ];
}

function DashboardLoadingState() {
  return (
    <CenteredPage>
      <p role="status" className="text-base text-on-surface-variant">
        Loading repository metadata...
      </p>
    </CenteredPage>
  );
}

function DashboardErrorState({ message }: { message: string }) {
  return (
    <CenteredPage>
      <section className="w-full max-w-md rounded-3xl border border-outline-variant bg-surface-container-low p-8">
        <p role="alert" className="font-medium text-error">
          {message}
        </p>
        <Link
          to={HOME_ROUTE}
          className="mt-4 inline-block rounded-full bg-primary-container px-5 py-2.5 text-sm font-medium text-on-primary-container"
        >
          Back to Search
        </Link>
      </section>
    </CenteredPage>
  );
}

export default function Dashboard() {
  const { owner, repository } = useParams<DashboardRouteParams>();
  const repositoryState = useRepository(owner, repository);

  if (repositoryState.status === "loading") {
    return <DashboardLoadingState />;
  }

  if (repositoryState.status === "error") {
    return <DashboardErrorState message={repositoryState.errorMessage} />;
  }

  const repositoryData = repositoryState.data;
  const summaryMetrics = buildSummaryMetrics(repositoryData);

  return (
    <main className="flex-1 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <RepositoryHeader repository={repositoryData} />

        <section
          aria-label="Summary metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {summaryMetrics.map((metric) => (
            <MetricCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
