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
	{ path: "/contributors", method: "getContributors" },
];

function isDotSegment(value: string): boolean {
	return value === "." || value === "..";
}

function createRepositoryHandler(
	repositoryService: RepositoryService,
	method: keyof RepositoryService,
): RequestHandler<RepositoryParams> {
	return async (req, res) => {
		const { owner, repository } = req.params;
		if (isDotSegment(owner) || isDotSegment(repository)) {
			res.status(400).json({ error: "Invalid repository parameters" });
			return;
		}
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
			createRepositoryHandler(repositoryService, method),
		);
	}

	return router;
}
