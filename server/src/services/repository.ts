import { RequestError } from "octokit";
import type { GitHubClient } from "../config/github.ts";
import type {
	RepositoryLanguages,
	RepositoryOverview,
} from "../models/repository.ts";
import { calculatePercentage } from "../utilities/percentage.ts";

type GitHubRepository = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["get"]>
>["data"];

type GitHubRepositoryLanguages = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["listLanguages"]>
>["data"];

export class RepositoryNotFoundError extends Error {
	constructor(cause?: unknown) {
		super("Repository not found", { cause });
		this.name = "RepositoryNotFoundError";
	}
}

export interface RepositoryService {
	getOverview(owner: string, repository: string): Promise<RepositoryOverview>;
	getLanguages(owner: string, repository: string): Promise<RepositoryLanguages>;
}

function mapRepositoryOverview(data: GitHubRepository): RepositoryOverview {
	return {
		name: data.name,
		fullName: data.full_name,
		owner: data.owner.login,
		ownerAvatarUrl: data.owner.avatar_url,
		description: data.description ?? null,
		url: data.html_url,
		homepage: data.homepage || null,
		language: data.language ?? null,
		topics: data.topics ?? [],
		license: data.license?.name ?? null,
		defaultBranch: data.default_branch,
		stars: data.stargazers_count,
		forks: data.forks_count,
		watchers: data.subscribers_count,
		openIssues: data.open_issues_count,
		isArchived: data.archived,
		isFork: data.fork,
		createdAt: data.created_at,
		updatedAt: data.updated_at,
		pushedAt: data.pushed_at,
	};
}

function mapRepositoryLanguages(
	data: GitHubRepositoryLanguages,
): RepositoryLanguages {
	const entries = Object.entries(data).sort(([, a], [, b]) => b - a);
	const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);

	const languages = entries.map(([name, bytes]) => ({
		name,
		bytes,
		percentage: calculatePercentage(bytes, totalBytes),
	}));

	return {
		totalBytes,
		languages,
	};
}

function isNotFoundError(error: unknown): boolean {
	return error instanceof RequestError && error.status === 404;
}

export function createRepositoryService(
	githubClient: GitHubClient,
): RepositoryService {
	return {
		async getOverview(owner, repository) {
			try {
				const { data } = await githubClient.rest.repos.get({
					owner,
					repo: repository,
				});

				return mapRepositoryOverview(data);
			} catch (error) {
				if (isNotFoundError(error)) {
					throw new RepositoryNotFoundError(error);
				}

				throw error;
			}
		},
		async getLanguages(owner, repository) {
			try {
				const { data } = await githubClient.rest.repos.listLanguages({
					owner,
					repo: repository,
				});

				return mapRepositoryLanguages(data);
			} catch (error) {
				if (isNotFoundError(error)) {
					throw new RepositoryNotFoundError(error);
				}

				throw error;
			}
		},
	};
}
