import express, { type Express } from "express";
import { createGitHubClient } from "./config/github.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { createRateLimiter } from "./middleware/rate-limiter.ts";
import { createRepositoryRouter } from "./routes/repository.ts";
import {
	createRepositoryService,
	type RepositoryService,
} from "./services/repository.ts";

export function createApp(
	repositoryService: RepositoryService = createRepositoryService(
		createGitHubClient(),
	),
): Express {
	const app = express();

	app.use(createRateLimiter());
	app.use(createRepositoryRouter(repositoryService));
	app.use(errorHandler);

	return app;
}
