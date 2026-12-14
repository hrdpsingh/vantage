import express, { type Express } from "express";
import { createGitHubClient } from "./config/github.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { createRepositoryRouter } from "./routes/repository.ts";
import { createRepositoryService } from "./services/repository.ts";

export function createApp(): Express {
	const app = express();
	const githubClient = createGitHubClient();
	const repositoryService = createRepositoryService(githubClient);

	app.use(createRepositoryRouter(repositoryService));
	app.use(errorHandler);

	return app;
}
