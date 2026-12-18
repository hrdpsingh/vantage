import { useParams } from "react-router";

import RepositoryContributors from "../components/RepositoryContributors";
import RepositoryHealth from "../components/RepositoryHealth";
import RepositoryOverview from "../components/RepositoryOverview";
import { useRepositoryResource } from "../hooks/useRepositoryResource";
import {
  fetchRepositoryContributors,
  fetchRepositoryHealth,
  fetchRepositoryOverview,
} from "../utilities/repositoryApi";

export default function Dashboard() {
  const { owner, repository } = useParams();
  const overview = useRepositoryResource(owner, repository, fetchRepositoryOverview);
  const health = useRepositoryResource(owner, repository, fetchRepositoryHealth);
  const contributors = useRepositoryResource(owner, repository, fetchRepositoryContributors);

  return (
    <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {overview && <RepositoryOverview overview={overview} />}
        {(health || contributors) && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {health && <RepositoryHealth health={health} />}
            {contributors && <RepositoryContributors contributors={contributors} />}
          </div>
        )}
      </div>
    </main>
  );
}
