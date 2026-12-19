import { type RequestHandler, Router } from "express";
import type { z } from "zod";
import { validateRepositoryParams } from "../middleware/validate-repository-params.ts";
import {
  type RepositoryParams,
  repositoryCommitActivitySchema,
  repositoryCommitFrequencySchema,
  repositoryContributorsSchema,
  repositoryHealthSchema,
  repositoryLanguagesSchema,
  repositoryOverviewSchema,
} from "../models/repository.ts";
import type { RepositoryService } from "../services/repository.ts";
import { setRateLimitHeaders } from "../utilities/rate-limit-headers.ts";

const REPOSITORY_BASE_PATH = "/:owner/:repository";

export interface RepositoryRouteDefinition {
  readonly path: string;
  readonly method: keyof RepositoryService;
  readonly summary: string;
  readonly responseSchemaName: string;
  readonly responseSchema: z.ZodType;
}

export const REPOSITORY_ROUTES: readonly RepositoryRouteDefinition[] = [
  {
    path: "/overview",
    method: "getOverview",
    summary: "Get repository overview",
    responseSchemaName: "RepositoryOverview",
    responseSchema: repositoryOverviewSchema,
  },
  {
    path: "/languages",
    method: "getLanguages",
    summary: "Get repository languages",
    responseSchemaName: "RepositoryLanguages",
    responseSchema: repositoryLanguagesSchema,
  },
  {
    path: "/commits/frequency",
    method: "getCommitFrequency",
    summary: "Get repository commit frequency",
    responseSchemaName: "RepositoryCommitFrequency",
    responseSchema: repositoryCommitFrequencySchema,
  },
  {
    path: "/commits/activity",
    method: "getCommitActivity",
    summary: "Get repository commit activity",
    responseSchemaName: "RepositoryCommitActivity",
    responseSchema: repositoryCommitActivitySchema,
  },
  {
    path: "/health",
    method: "getHealth",
    summary: "Get repository health",
    responseSchemaName: "RepositoryHealth",
    responseSchema: repositoryHealthSchema,
  },
  {
    path: "/contributors",
    method: "getContributors",
    summary: "Get repository contributors",
    responseSchemaName: "RepositoryContributors",
    responseSchema: repositoryContributorsSchema,
  },
];

function createRepositoryHandler(
  repositoryService: RepositoryService,
  method: keyof RepositoryService,
): RequestHandler<RepositoryParams> {
  return async (req, res) => {
    const { owner, repository } = req.params;
    const { data, rateLimit } = await repositoryService[method](owner, repository);
    setRateLimitHeaders(res, rateLimit);
    res.json(data);
  };
}

export function createRepositoryRouter(repositoryService: RepositoryService): Router {
  const router = Router();

  for (const { path, method } of REPOSITORY_ROUTES) {
    router.get(
      `${REPOSITORY_BASE_PATH}${path}`,
      validateRepositoryParams,
      createRepositoryHandler(repositoryService, method),
    );
  }

  return router;
}
