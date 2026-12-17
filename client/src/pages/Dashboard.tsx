import { useParams } from "react-router";

import RepositoryOverview from "../components/RepositoryOverview";
import { useRepositoryOverview } from "../hooks/useRepositoryOverview";

export default function Dashboard() {
  const { owner, repository } = useParams();
  const overview = useRepositoryOverview(owner, repository);

  return (
    <main className="min-h-dvh bg-surface px-4 py-8 text-on-surface sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {overview && <RepositoryOverview overview={overview} />}
      </div>
    </main>
  );
}
