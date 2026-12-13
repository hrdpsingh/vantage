import type { GitHubClient } from "../config/github.ts";
import type { RepositoryOverview } from "../models/repository.ts";

type GitHubRepository = Awaited<
	ReturnType<GitHubClient["rest"]["repos"]["get"]>
>["data"];

export interface RepositoryService {
	getOverview(owner: string, repository: string): Promise<RepositoryOverview>;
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

export function createRepositoryService(
	githubClient: GitHubClient,
): RepositoryService {
	return {
		async getOverview(owner, repository) {
			const { data } = await githubClient.rest.repos.get({
				owner,
				repo: repository,
			});

			return mapRepositoryOverview(data);
		},
	};
}
