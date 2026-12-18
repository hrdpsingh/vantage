import { useParams } from "react-router";

import RepositoryHealth from "../components/RepositoryHealth";
import RepositoryOverview from "../components/RepositoryOverview";
import { useRepositoryResource } from "../hooks/useRepositoryResource";
import { fetchRepositoryHealth, fetchRepositoryOverview } from "../utilities/repositoryApi";

export default function Dashboard() {
  const { owner, repository } = useParams();
  const overview = useRepositoryResource(owner, repository, fetchRepositoryOverview);
  const health = useRepositoryResource(owner, repository, fetchRepositoryHealth);

  return (
    <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {overview && <RepositoryOverview overview={overview} />}
        {health && <RepositoryHealth health={health} />}
      </div>
    </main>
  );
}
