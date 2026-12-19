import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import {
  type RepositoryCommitActivity,
  repositoryCommitActivityFixture,
} from "../fixtures/repositoryCommitActivity";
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

export interface MockRepositoryApiOptions {
  owner?: string;
  repository?: string;
  overview?: RepositoryOverview;
  languages?: RepositoryLanguages;
  commitFrequency?: RepositoryCommitFrequency;
  commitActivity?: RepositoryCommitActivity;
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
  commitActivity = repositoryCommitActivityFixture,
  health = repositoryHealthFixture,
  contributors = repositoryContributorsFixture,
  onOverviewRequest,
}: MockRepositoryApiOptions = {}) {
  const basePath = `*/${owner}/${repository}`;

  server.use(
    http.get(`${basePath}/overview`, () => {
      onOverviewRequest?.();
      return HttpResponse.json(overview);
    }),
    http.get(`${basePath}/languages`, () => HttpResponse.json(languages)),
    http.get(`${basePath}/commits/frequency`, () => HttpResponse.json(commitFrequency)),
    http.get(`${basePath}/commits/activity`, () => HttpResponse.json(commitActivity)),
    http.get(`${basePath}/health`, () => HttpResponse.json(health)),
    http.get(`${basePath}/contributors`, () => HttpResponse.json(contributors)),
  );
}
