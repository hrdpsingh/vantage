import { Link } from "react-router";
import type { RepositoryResponse } from "../utils/api";
import { HOME_ROUTE } from "../utils/routes";

export interface RepositoryHeaderProps {
  repository: RepositoryResponse;
}

export default function RepositoryHeader({
  repository,
}: RepositoryHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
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
          rel="noopener noreferrer"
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
    </div>
  );
}
