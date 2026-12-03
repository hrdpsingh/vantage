import { useFetch } from "../hooks/useFetch";
import type { Details } from "../types/repository";
import { Card } from "../components/Card";
import { Info } from "../components/Info";
import { Link, Storage } from "@mui/icons-material";
import { Loader } from "../components/Loader";
import { backendUrl } from "./Url";

interface Data {
  avatarUrl: string;
  name: string;
  size: number;
  htmlUrl: string;
  starsCount: number;
  forksCount: number;
  issuesCount: number;
  lastUpdate: string;
  topics: string[];
}

export function Overview({ username, repository }: Details) {
  const url = `${backendUrl}/${username}/${repository}/overview`;
  const data = useFetch<Data>(url, true);

  return (
    <div className="p-4 bg-gray-900 border-b border-gray-800">
      {data ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <img src={data.avatarUrl} className="w-12 h-12 rounded-md"></img>
            <div className="flex flex-col">
              <h1 className="text-lg">{data.name}</h1>
              <div className="flex items-center space-x-1 text-gray-400 text-sm">
                <Storage fontSize="small"></Storage>
                <p>{data.size} GB</p>
              </div>
            </div>
            <a
              href={data.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white bg-gray-800 px-2 py-1 rounded-md border border-gray-700 flex items-center space-x-1"
            >
              <Link fontSize="small"></Link>
              <span>GitHub</span>
            </a>
          </div>
          <div className="grid grid-cols-2 md:flex md:flex-wrap gap-8">
            <Card elevated={false} className="md:grow">
              <Info header="Stars" value={String(data.starsCount)} />
            </Card>
            <Card elevated={false} className="md:grow">
              <Info header="Forks" value={String(data.forksCount)} />
            </Card>
            <Card elevated={false} className="md:grow">
              <Info header="Issues" value={String(data.issuesCount)} />
            </Card>
            <Card elevated={false} className="md:grow min-w-0">
              <Info header="Last Update" value={data.lastUpdate} />
            </Card>
          </div>
          <div className="flex flex-row flex-wrap items-center gap-4">
            {data.topics?.map((topic) => (
              <p className="text-white" key={topic}>#{topic}</p>
            ))}
          </div>
        </div>
      ) : (
        <Loader elevated={true}></Loader>
      )}
    </div>
  );
}
