import { REPOSITORY_ROUTES } from "../../../../shared/routes/repository";
import { getRepositoryHealth, getRepositoryOverview } from "./service";

export const repositoryRoutes = [
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.overview }),
    handler: getRepositoryOverview,
  },
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.health }),
    handler: getRepositoryHealth,
  },
];
