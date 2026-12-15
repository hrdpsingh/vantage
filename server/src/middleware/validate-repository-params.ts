import type { RequestHandler } from "express";
import {
	type RepositoryParams,
	repositoryParamsSchema,
} from "../models/repository.ts";

export const INVALID_REPOSITORY_PARAMS_MESSAGE =
	"Invalid repository parameters";

export const validateRepositoryParams: RequestHandler<RepositoryParams> = (
	req,
	res,
	next,
) => {
	const result = repositoryParamsSchema.safeParse(req.params);

	if (!result.success) {
		res.status(400).json({ error: INVALID_REPOSITORY_PARAMS_MESSAGE });
		return;
	}

	next();
};
