import { type RequestHandler, Router } from "express";
import type { RepositoryService } from "../services/repository.ts";

interface RepositoryParams {
	owner: string;
	repository: string;
}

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
];

function createRepositoryHandler(
	getResource: (owner: string, repository: string) => Promise<unknown>,
): RequestHandler<RepositoryParams> {
	return async (req, res) => {
		const { owner, repository } = req.params;
		const resource = await getResource(owner, repository);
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
			createRepositoryHandler((owner, repository) =>
				repositoryService[method](owner, repository),
			),
		);
	}

	return router;
}
