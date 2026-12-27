import { ROUTES } from "../../../../shared/routes/github";
import { handleHealth, handleOverview } from "./handlers";

export const githubRoutes = {
  [ROUTES.overview]: handleOverview,
  [ROUTES.health]: handleHealth,
};
