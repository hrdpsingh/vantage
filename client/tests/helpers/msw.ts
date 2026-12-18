import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import { type RepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { type RepositoryOverview, repositoryOverviewFixture } from "../fixtures/repositoryOverview";

export const server = setupServer();

interface MockRepositoryApiOptions {
  owner?: string;
  repository?: string;
  overview?: RepositoryOverview;
  health?: RepositoryHealth;
  onOverviewRequest?: () => void;
}

export function mockRepositoryApi({
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
  overview = repositoryOverviewFixture,
  health = repositoryHealthFixture,
  onOverviewRequest,
}: MockRepositoryApiOptions = {}) {
  server.use(
    http.get(`*/${owner}/${repository}/overview`, () => {
      onOverviewRequest?.();
      return HttpResponse.json(overview);
    }),
    http.get(`*/${owner}/${repository}/health`, () => {
      return HttpResponse.json(health);
    }),
  );
}
