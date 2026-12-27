import type { ROUTES } from "../../shared/routes/github";
import { routeNotFound } from "./errors/responses";
import { githubRoutes } from "./modules/github/routes";

export default {
  routes: githubRoutes,
  fetch: routeNotFound,
} satisfies Bun.Serve.Options<undefined, (typeof ROUTES)[keyof typeof ROUTES]>;
