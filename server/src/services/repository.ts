import { RequestError } from "octokit";
import type { GitHubClient } from "../config/github.ts";
import type {
	RepositoryCommitActivity,
	RepositoryCommitFrequency,
	RepositoryHealth,
	RepositoryLanguages,
	RepositoryOverview,
} from "../models/repository.ts";
import {
	mapRepositoryCommitActivity,
	mapRepositoryCommitFrequency,
	mapRepositoryHealth,
	mapRepositoryLanguages,
	mapRepositoryOverview,
} from "./repository-mappers.ts";

type GitHubRepositoryParams = {
	owner: string;
	repo: string;
};

export class RepositoryNotFoundError extends Error {
	constructor(cause?: unknown) {
		super("Repository not found", { cause });
		this.name = "RepositoryNotFoundError";
	}
}

export interface RepositoryService {
	getOverview(owner: string, repository: string): Promise<RepositoryOverview>;
	getLanguages(owner: string, repository: string): Promise<RepositoryLanguages>;
	getCommitFrequency(
		owner: string,
		repository: string,
	): Promise<RepositoryCommitFrequency>;
	getCommitActivity(
		owner: string,
		repository: string,
	): Promise<RepositoryCommitActivity>;
	getHealth(owner: string, repository: string): Promise<RepositoryHealth>;
}

function isNotFoundError(error: unknown): boolean {
	return error instanceof RequestError && error.status === 404;
}

async function fetchRepositoryData<T>(
	owner: string,
	repository: string,
	request: (params: GitHubRepositoryParams) => Promise<{ data: T }>,
): Promise<T> {
	try {
		const { data } = await request({ owner, repo: repository });
		return data;
	} catch (error) {
		if (isNotFoundError(error)) {
			throw new RepositoryNotFoundError(error);
		}

		throw error;
	}
}

function createRepositoryOperation<TData, TResult>(
	request: (params: GitHubRepositoryParams) => Promise<{ data: TData }>,
	mapData: (data: TData) => TResult,
): (owner: string, repository: string) => Promise<TResult> {
	return async (owner, repository) => {
		const data = await fetchRepositoryData(owner, repository, request);
		return mapData(data);
	};
}

export function createRepositoryService(
	githubClient: GitHubClient,
): RepositoryService {
	const { repos } = githubClient.rest;

	return {
		getOverview: createRepositoryOperation(
			(params) => repos.get(params),
			mapRepositoryOverview,
		),
		getLanguages: createRepositoryOperation(
			(params) => repos.listLanguages(params),
			mapRepositoryLanguages,
		),
		getCommitFrequency: createRepositoryOperation(
			(params) => repos.getPunchCardStats(params),
			mapRepositoryCommitFrequency,
		),
		getCommitActivity: createRepositoryOperation(
			(params) => repos.getCommitActivityStats(params),
			mapRepositoryCommitActivity,
		),
		getHealth: createRepositoryOperation(
			(params) => repos.getCommunityProfileMetrics(params),
			mapRepositoryHealth,
		),
	};
}
