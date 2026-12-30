import { REPOSITORY_ROUTE } from "../../../../shared/routes/repository";
import { getRepositoryDashboard } from "./service";

export const repositoryRoutes = [
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTE }),
    handler: getRepositoryDashboard,
  },
];
