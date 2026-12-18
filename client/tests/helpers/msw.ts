import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import {
  type RepositoryCommitFrequency,
  repositoryCommitFrequencyFixture,
} from "../fixtures/repositoryCommitFrequency";
import {
  type RepositoryContributors,
  repositoryContributorsFixture,
} from "../fixtures/repositoryContributors";
import { type RepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import {
  type RepositoryLanguages,
  repositoryLanguagesFixture,
} from "../fixtures/repositoryLanguages";
import { type RepositoryOverview, repositoryOverviewFixture } from "../fixtures/repositoryOverview";

export const server = setupServer();

interface MockRepositoryApiOptions {
  owner?: string;
  repository?: string;
  overview?: RepositoryOverview;
  languages?: RepositoryLanguages;
  commitFrequency?: RepositoryCommitFrequency;
  health?: RepositoryHealth;
  contributors?: RepositoryContributors;
  onOverviewRequest?: () => void;
}

export function mockRepositoryApi({
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
  overview = repositoryOverviewFixture,
  languages = repositoryLanguagesFixture,
  commitFrequency = repositoryCommitFrequencyFixture,
  health = repositoryHealthFixture,
  contributors = repositoryContributorsFixture,
  onOverviewRequest,
}: MockRepositoryApiOptions = {}) {
  server.use(
    http.get(`*/${owner}/${repository}/overview`, () => {
      onOverviewRequest?.();
      return HttpResponse.json(overview);
    }),
    http.get(`*/${owner}/${repository}/languages`, () => {
      return HttpResponse.json(languages);
    }),
    http.get(`*/${owner}/${repository}/commits/frequency`, () => {
      return HttpResponse.json(commitFrequency);
    }),
    http.get(`*/${owner}/${repository}/health`, () => {
      return HttpResponse.json(health);
    }),
    http.get(`*/${owner}/${repository}/contributors`, () => {
      return HttpResponse.json(contributors);
    }),
  );
}
