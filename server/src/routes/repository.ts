import { type RequestHandler, Router } from "express";
import { validateRepositoryParams } from "../middleware/validate-repository-params.ts";
import type { RepositoryParams } from "../models/repository.ts";
import type { RepositoryService } from "../services/repository.ts";

const REPOSITORY_BASE_PATH = "/:owner/:repository";

const REPOSITORY_ROUTES: ReadonlyArray<{
	path: string;
	method: keyof RepositoryService;
}> = [
	{ path: "/overview", method: "getOverview" },
	{ path: "/languages", method: "getLanguages" },
	{ path: "/commits/frequency", method: "getCommitFrequency" },
	{ path: "/commits/activity", method: "getCommitActivity" },
	{ path: "/health", method: "getHealth" },
	{ path: "/contributors", method: "getContributors" },
];

function createRepositoryHandler(
	repositoryService: RepositoryService,
	method: keyof RepositoryService,
): RequestHandler<RepositoryParams> {
	return async (req, res) => {
		const { owner, repository } = req.params;
		const resource = await repositoryService[method](owner, repository);
		res.json(resource);
	};
}

export function createRepositoryRouter(
	repositoryService: RepositoryService,
): Router {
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
