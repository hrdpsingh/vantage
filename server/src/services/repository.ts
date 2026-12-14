import { RequestError } from "octokit";
import type { GitHubClient } from "../config/github.ts";
import {
	DAYS_OF_WEEK,
	type DailyCommitFrequency,
	HOURS_PER_DAY,
	type RepositoryCommitFrequency,
	type RepositoryHealth,
	type RepositoryLanguages,
	type RepositoryOverview,
} from "../models/repository.ts";
import { calculatePercentage } from "../utilities/percentage.ts";

type GitHubRepository = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["get"]>
>["data"];

type GitHubRepositoryLanguages = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["listLanguages"]>
>["data"];

type GitHubRepositoryPunchCard = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["getPunchCardStats"]>
>["data"];

type GitHubRepositoryCommunityProfile = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["getCommunityProfileMetrics"]>
>["data"];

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
	getHealth(owner: string, repository: string): Promise<RepositoryHealth>;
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

function mapRepositoryCommitFrequency(
	data: GitHubRepositoryPunchCard | undefined,
): RepositoryCommitFrequency {
	const days: DailyCommitFrequency[] = DAYS_OF_WEEK.map((day) => ({
		day,
		hours: Array.from({ length: HOURS_PER_DAY }, () => 0),
	}));

	let totalCommits = 0;

	if (Array.isArray(data)) {
		for (const [day, hour, commits] of data) {
			const dayBucket = days[day];
			if (dayBucket && hour >= 0 && hour < HOURS_PER_DAY) {
				dayBucket.hours[hour] += commits;
				totalCommits += commits;
			}
		}
	}

	return {
		totalCommits,
		days,
	};
}

function mapRepositoryHealth(
	data: GitHubRepositoryCommunityProfile,
): RepositoryHealth {
	const { files } = data;

	return {
		healthPercentage: data.health_percentage,
		description: data.description ?? null,
		documentation: data.documentation ?? null,
		updatedAt: data.updated_at ?? null,
		files: {
			readme: files.readme?.html_url ?? null,
			contributing: files.contributing?.html_url ?? null,
			issueTemplate: files.issue_template?.html_url ?? null,
			pullRequestTemplate: files.pull_request_template?.html_url ?? null,
			codeOfConduct: files.code_of_conduct
				? {
						name: files.code_of_conduct.name,
						url:
							files.code_of_conduct.html_url ??
							files.code_of_conduct_file?.html_url ??
							null,
					}
				: null,
			license: files.license
				? {
						name: files.license.name,
						spdxId: files.license.spdx_id ?? null,
						url: files.license.html_url ?? null,
					}
				: null,
		},
	};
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

export function createRepositoryService(
	githubClient: GitHubClient,
): RepositoryService {
	const { repos } = githubClient.rest;

	return {
		async getOverview(owner, repository) {
			const data = await fetchRepositoryData(owner, repository, (params) =>
				repos.get(params),
			);
			return mapRepositoryOverview(data);
		},
		async getLanguages(owner, repository) {
			const data = await fetchRepositoryData(owner, repository, (params) =>
				repos.listLanguages(params),
			);
			return mapRepositoryLanguages(data);
		},
		async getCommitFrequency(owner, repository) {
			const data = await fetchRepositoryData(owner, repository, (params) =>
				repos.getPunchCardStats(params),
			);
			return mapRepositoryCommitFrequency(data);
		},
		async getHealth(owner, repository) {
			const data = await fetchRepositoryData(owner, repository, (params) =>
				repos.getCommunityProfileMetrics(params),
			);
			return mapRepositoryHealth(data);
		},
	};
}
