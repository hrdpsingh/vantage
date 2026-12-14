import { type RequestHandler, Router } from "express";
import type { RepositoryService } from "../services/repository.ts";

interface RepositoryParams {
	owner: string;
	repository: string;
}

function createRepositoryHandler<T>(
	getResource: (owner: string, repository: string) => Promise<T>,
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

	router.get(
		"/:owner/:repository/overview",
		createRepositoryHandler((owner, repository) =>
			repositoryService.getOverview(owner, repository),
		),
	);

	router.get(
		"/:owner/:repository/languages",
		createRepositoryHandler((owner, repository) =>
			repositoryService.getLanguages(owner, repository),
		),
	);

	router.get(
		"/:owner/:repository/commits/frequency",
		createRepositoryHandler((owner, repository) =>
			repositoryService.getCommitFrequency(owner, repository),
		),
	);

	router.get(
		"/:owner/:repository/health",
		createRepositoryHandler((owner, repository) =>
			repositoryService.getHealth(owner, repository),
		),
	);

	return router;
}
