import { Router } from "express";
import type { RepositoryService } from "../services/repository.ts";

export function createRepositoryRouter(
	repositoryService: RepositoryService,
): Router {
	const router = Router();

	router.get("/:owner/:repository/overview", async (req, res) => {
		const { owner, repository } = req.params;
		const overview = await repositoryService.getOverview(owner, repository);
		res.json(overview);
	});

	router.get("/:owner/:repository/languages", async (req, res) => {
		const { owner, repository } = req.params;
		const languages = await repositoryService.getLanguages(owner, repository);
		res.json(languages);
	});

	return router;
}
