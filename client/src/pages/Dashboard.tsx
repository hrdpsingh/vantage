import { useParams } from "react-router";

import RepositoryHealth from "../components/RepositoryHealth";
import RepositoryOverview from "../components/RepositoryOverview";
import { useRepositoryHealth } from "../hooks/useRepositoryHealth";
import { useRepositoryOverview } from "../hooks/useRepositoryOverview";

export default function Dashboard() {
  const { owner, repository } = useParams();
  const overview = useRepositoryOverview(owner, repository);
  const health = useRepositoryHealth(owner, repository);

  return (
    <main className="min-h-dvh bg-surface px-4 py-8 text-on-surface sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {overview && <RepositoryOverview overview={overview} />}
        {health && <RepositoryHealth health={health} />}
      </div>
    </main>
  );
}
