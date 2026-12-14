import type { RequestHandler } from "express";

export interface RepositoryParams {
	owner: string;
	repository: string;
}

const INVALID_REPOSITORY_PARAMS_MESSAGE = "Invalid repository parameters";

function isDotSegment(value: string): boolean {
	return value === "." || value === "..";
}

export const validateRepositoryParams: RequestHandler<RepositoryParams> = (
	req,
	res,
	next,
) => {
	const { owner, repository } = req.params;

	if (isDotSegment(owner) || isDotSegment(repository)) {
		res.status(400).json({ error: INVALID_REPOSITORY_PARAMS_MESSAGE });
		return;
	}

	next();
};
