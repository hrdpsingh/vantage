import { REPOSITORY_ROUTES } from "../../../../shared/routes/repository";
import {
  getRepositoryContributors,
  getRepositoryHealth,
  getRepositoryHourlyCommits,
  getRepositoryLanguages,
  getRepositoryOverview,
  getRepositoryWeeklyCommits,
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
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.hourlyCommits }),
    handler: getRepositoryHourlyCommits,
  },
  {
    pattern: new URLPattern({ pathname: REPOSITORY_ROUTES.weeklyCommits }),
    handler: getRepositoryWeeklyCommits,
  },
];
