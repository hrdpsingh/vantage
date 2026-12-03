import { useFetch } from "../hooks/useFetch";
import type { Details } from "../types/repository";
import { ProfileCard } from "../components/ProfileCard";
import { Loader } from "../components/Loader";
import { backendUrl } from "./Url";

interface Data {
  documentation: string;
  codeOfConduct: string;
  license: string;
  readme: string;
  issueTemplate: string;
  pullRequestTemplate: string;
}

export function Profile({ username, repository }: Details) {
  const url = `${backendUrl}/${username}/${repository}/commit-activity`;
  const data = useFetch<Data>(url, true);

  return (
    <div>
      {data ? (
        <div className="flex flex-wrap gap-6">
          <ProfileCard
            url={data.documentation}
            text="Documentation"
          ></ProfileCard>
          <ProfileCard
            url={data.codeOfConduct}
            text="Code of Conduct"
          ></ProfileCard>
          <ProfileCard url={data.license} text="License"></ProfileCard>
          <ProfileCard url={data.readme} text="README"></ProfileCard>
          <ProfileCard
            url={data.issueTemplate}
            text="Issue Template"
          ></ProfileCard>
          <ProfileCard
            url={data.pullRequestTemplate}
            text="Pull Request Template"
          ></ProfileCard>
        </div>
      ) : (
        <Loader elevated={false}></Loader>
      )}
    </div>
  );
}
