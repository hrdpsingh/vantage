import express, { type Express } from "express";
import { createRepositoryRouter } from "./routes/repository.ts";

export function createApp(): Express {
	const app = express();
	app.use(createRepositoryRouter());
	return app;
}
