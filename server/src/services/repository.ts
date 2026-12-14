import {
	type GitHubClient,
	type GitHubRepositoryParams,
	isGitHubNotFoundError,
} from "../config/github.ts";
import {
	type RepositoryCommitActivity,
	type RepositoryCommitFrequency,
	type RepositoryContributors,
	type RepositoryHealth,
	type RepositoryLanguages,
	RepositoryNotFoundError,
	type RepositoryOverview,
} from "../models/repository.ts";
import {
	mapRepositoryCommitActivity,
	mapRepositoryCommitFrequency,
	mapRepositoryContributors,
	mapRepositoryHealth,
	mapRepositoryLanguages,
	mapRepositoryOverview,
} from "./repository-mappers.ts";

export type RepositoryQuery<TResult> = (
	owner: string,
	repository: string,
) => Promise<TResult>;

export interface RepositoryService {
	getOverview: RepositoryQuery<RepositoryOverview>;
	getLanguages: RepositoryQuery<RepositoryLanguages>;
	getCommitFrequency: RepositoryQuery<RepositoryCommitFrequency>;
	getCommitActivity: RepositoryQuery<RepositoryCommitActivity>;
	getHealth: RepositoryQuery<RepositoryHealth>;
	getContributors: RepositoryQuery<RepositoryContributors>;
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
		if (isGitHubNotFoundError(error)) {
			throw new RepositoryNotFoundError(error);
		}

		throw error;
	}
}

function createRepositoryOperation<TData, TResult>(
	request: (params: GitHubRepositoryParams) => Promise<{ data: TData }>,
	mapData: (data: TData) => TResult,
): RepositoryQuery<TResult> {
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
		getContributors: createRepositoryOperation(
			(params) => repos.listContributors(params),
			mapRepositoryContributors,
		),
	};
}
