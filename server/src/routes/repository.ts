import { Router } from "express";
import { getRepositoryOverview } from "../services/repository.ts";

export function createRepositoryRouter(): Router {
	const router = Router();

	router.get("/:owner/:repository/overview", async (req, res) => {
		const { owner, repository } = req.params;
		const overview = await getRepositoryOverview(owner, repository);
		res.json(overview);
	});

	return router;
}
