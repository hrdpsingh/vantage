import { REPOSITORY_ROUTES } from "../../../../shared/routes/repository";
import {
  getRepositoryContributors,
  getRepositoryHealth,
  getRepositoryLanguages,
  getRepositoryOverview,
} from "./service";

export const repositoryRoutes = [
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.overview }),
    handler: getRepositoryOverview,
  },
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.health }),
    handler: getRepositoryHealth,
  },
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.languages }),
    handler: getRepositoryLanguages,
  },
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.contributors }),
    handler: getRepositoryContributors,
  },
];
