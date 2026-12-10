import { Link, useParams } from "react-router";
import MetricCard, { type MetricCardProps } from "../components/MetricCard";
import type { RepositoryResponse } from "../utils/api";
import { HOME_ROUTE } from "../utils/routes";
import { useRepository } from "../utils/useRepository";

const KILOBYTES_UNIT = "KB";

/**
 * Maps repository metadata into labeled summary metric entries for display.
 *
 * @param repository - Normalized repository metadata from the API.
 * @returns Ordered list of metric card definitions.
 */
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

/**
 * Centered loading indicator displayed while repository metadata is fetched.
 *
 * @returns Accessible loading status view.
 */
function DashboardLoadingState() {
  return (
    <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
      <p role="status" className="text-base text-on-surface-variant">
        Loading repository metadata...
      </p>
    </main>
  );
}

/**
 * Centered error card displayed when repository parameters are missing or
 * metadata fetching fails.
 *
 * @param props - Error message to present to the user.
 * @returns Error alert card with navigation back to the search page.
 */
function DashboardErrorState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-3xl bg-surface-container-low p-8 border border-outline-variant">
        <p role="alert" className="text-error font-medium">
          {message}
        </p>
        <Link
          to={HOME_ROUTE}
          className="mt-4 inline-block rounded-full bg-primary-container px-5 py-2.5 text-sm font-medium text-on-primary-container"
        >
          Back to Search
        </Link>
      </section>
    </main>
  );
}

/**
 * Header section displaying the repository identity and primary navigation links.
 *
 * @param props - Normalized repository metadata for the header.
 * @returns Repository dashboard header element.
 */
function DashboardHeader({ repository }: { repository: RepositoryResponse }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <img
          src={repository.logo}
          alt={`${repository.name} avatar`}
          className="h-14 w-14 rounded-2xl border border-outline-variant object-cover"
        />
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-on-surface">
            Repository Dashboard
          </h1>
          <p className="text-lg text-on-surface-variant">{repository.name}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <a
          href={repository.repository_link}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-on-primary"
        >
          Open on GitHub
        </a>
        <Link
          to={HOME_ROUTE}
          className="rounded-full bg-surface-container-high px-5 py-2.5 text-sm font-medium text-on-surface"
        >
          New Search
        </Link>
      </div>
    </header>
  );
}

/**
 * Displays summary metadata for the selected GitHub repository after fetching
 * it from the backend API.
 *
 * @returns Repository dashboard page, loading indicator, or error state.
 */
export default function Dashboard() {
  const { owner, repository } = useParams<{
    owner: string;
    repository: string;
  }>();
  const repositoryState = useRepository(owner, repository);

  if (repositoryState.status === "loading") {
    return <DashboardLoadingState />;
  }

  if (repositoryState.status !== "success") {
    return <DashboardErrorState message={repositoryState.errorMessage} />;
  }

  const repositoryData = repositoryState.data;
  const summaryMetrics = buildSummaryMetrics(repositoryData);

  return (
    <main className="min-h-screen bg-surface text-on-surface p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <DashboardHeader repository={repositoryData} />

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
