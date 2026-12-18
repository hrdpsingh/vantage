import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import {
  type RepositoryContributors,
  repositoryContributorsFixture,
} from "../fixtures/repositoryContributors";
import { type RepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { type RepositoryOverview, repositoryOverviewFixture } from "../fixtures/repositoryOverview";

export const server = setupServer();

interface MockRepositoryApiOptions {
  owner?: string;
  repository?: string;
  overview?: RepositoryOverview;
  health?: RepositoryHealth;
  contributors?: RepositoryContributors;
  onOverviewRequest?: () => void;
}

export function mockRepositoryApi({
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
  overview = repositoryOverviewFixture,
  health = repositoryHealthFixture,
  contributors = repositoryContributorsFixture,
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
    http.get(`*/${owner}/${repository}/contributors`, () => {
      return HttpResponse.json(contributors);
    }),
  );
}
