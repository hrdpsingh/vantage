import { useParams } from "react-router";

import RepositoryContributors from "../components/RepositoryContributors";
import RepositoryHealth from "../components/RepositoryHealth";
import RepositoryHourlyCommits from "../components/RepositoryHourlyCommits";
import RepositoryLanguages from "../components/RepositoryLanguages";
import RepositoryOverview from "../components/RepositoryOverview";
import RepositoryWeeklyCommits from "../components/RepositoryWeeklyCommits";
import { useRepositoryResource } from "../hooks/useRepositoryResource";

export default function Dashboard() {
  const { owner, repository } = useParams();
  const overview = useRepositoryResource(owner, repository, "overview");
  const health = useRepositoryResource(owner, repository, "health");
  const contributors = useRepositoryResource(owner, repository, "contributors");
  const languages = useRepositoryResource(owner, repository, "languages");
  const commitFrequency = useRepositoryResource(owner, repository, "commitFrequency");
  const commitActivity = useRepositoryResource(owner, repository, "commitActivity");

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
        {(languages || commitFrequency) && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {languages && <RepositoryLanguages languages={languages} />}
            {commitFrequency && <RepositoryHourlyCommits commitFrequency={commitFrequency} />}
          </div>
        )}
        {commitActivity && <RepositoryWeeklyCommits commitActivity={commitActivity} />}
      </div>
    </main>
  );
}
