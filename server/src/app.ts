import express, { type Express } from "express";
import morgan from "morgan";
import { createGitHubClient } from "./config/github.ts";
import { createCorsMiddleware } from "./middleware/cors.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { createRateLimiter } from "./middleware/rate-limiter.ts";
import { createRepositoryRouter } from "./routes/repository.ts";
import { createRepositoryService, type RepositoryService } from "./services/repository.ts";

export interface AppOptions {
  corsOrigin?: string;
  enableRequestLogging?: boolean;
  repositoryService?: RepositoryService;
}

export function createApp(options: AppOptions = {}): Express {
  const {
    corsOrigin = process.env.CORS_ORIGIN,
    enableRequestLogging = false,
    repositoryService = createRepositoryService(createGitHubClient()),
  } = options;
  const app = express();

  if (enableRequestLogging) {
    app.use(morgan("dev"));
  }

  if (corsOrigin?.trim()) {
    app.use(createCorsMiddleware(corsOrigin));
  }

  app.use(createRateLimiter());
  app.use(createRepositoryRouter(repositoryService));
  app.use(errorHandler);

  return app;
}
