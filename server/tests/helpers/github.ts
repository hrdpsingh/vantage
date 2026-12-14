import { HttpResponse, http, type JsonBodyType } from "msw";
import {
	createGitHubNotFoundFixture,
	type GitHubRepositoryCommitActivityFixture,
	type GitHubRepositoryCommunityProfileFixture,
	type GitHubRepositoryContributorsFixture,
	type GitHubRepositoryFixture,
	type GitHubRepositoryLanguagesFixture,
	type GitHubRepositoryPunchCardFixture,
} from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

const GITHUB_API_BASE_URL = "https://api.github.com";

export const GITHUB_REPOSITORY_PATHS = {
	overview: "",
	languages: "/languages",
	punchCard: "/stats/punch_card",
	commitActivity: "/stats/commit_activity",
	communityProfile: "/community/profile",
	contributors: "/contributors",
} as const;

function mockGitHubRepositoryEndpoint(
	fullName: string,
	path: string,
	resolver: () => Response,
): void {
	mockServer.use(
		http.get(`${GITHUB_API_BASE_URL}/repos/${fullName}${path}`, resolver),
	);
}

function mockGitHubRepositoryJson(
	fullName: string,
	path: string,
	body: JsonBodyType,
	init?: ResponseInit,
): void {
	mockGitHubRepositoryEndpoint(fullName, path, () =>
		HttpResponse.json(body, init),
	);
}

function mockGitHubRepositoryNoContent(fullName: string, path: string): void {
	mockGitHubRepositoryEndpoint(
		fullName,
		path,
		() => new HttpResponse(null, { status: 204 }),
	);
}

export function mockGitHubRepository(
	repository: GitHubRepositoryFixture,
): void {
	mockGitHubRepositoryJson(
		repository.full_name,
		GITHUB_REPOSITORY_PATHS.overview,
		repository,
	);
}

export function mockGitHubRepositoryLanguages(
	fullName: string,
	languages: GitHubRepositoryLanguagesFixture,
): void {
	mockGitHubRepositoryJson(
		fullName,
		GITHUB_REPOSITORY_PATHS.languages,
		languages,
	);
}

export function mockGitHubRepositoryPunchCard(
	fullName: string,
	punchCard: GitHubRepositoryPunchCardFixture,
): void {
	mockGitHubRepositoryJson(
		fullName,
		GITHUB_REPOSITORY_PATHS.punchCard,
		punchCard,
	);
}

export function mockGitHubRepositoryPunchCardEmpty(fullName: string): void {
	mockGitHubRepositoryNoContent(fullName, GITHUB_REPOSITORY_PATHS.punchCard);
}

export function mockGitHubRepositoryCommitActivity(
	fullName: string,
	commitActivity: GitHubRepositoryCommitActivityFixture,
): void {
	mockGitHubRepositoryJson(
		fullName,
		GITHUB_REPOSITORY_PATHS.commitActivity,
		commitActivity,
	);
}

export function mockGitHubRepositoryCommitActivityEmpty(
	fullName: string,
): void {
	mockGitHubRepositoryNoContent(
		fullName,
		GITHUB_REPOSITORY_PATHS.commitActivity,
	);
}

export function mockGitHubRepositoryCommunityProfile(
	fullName: string,
	communityProfile: GitHubRepositoryCommunityProfileFixture,
): void {
	mockGitHubRepositoryJson(
		fullName,
		GITHUB_REPOSITORY_PATHS.communityProfile,
		communityProfile,
	);
}

export function mockGitHubRepositoryContributors(
	fullName: string,
	contributors: GitHubRepositoryContributorsFixture,
): void {
	mockGitHubRepositoryJson(
		fullName,
		GITHUB_REPOSITORY_PATHS.contributors,
		contributors,
	);
}

export function mockGitHubRepositoryContributorsEmpty(fullName: string): void {
	mockGitHubRepositoryNoContent(fullName, GITHUB_REPOSITORY_PATHS.contributors);
}

export function mockGitHubRepositoryNotFound(
	fullName: string,
	path: string = GITHUB_REPOSITORY_PATHS.overview,
	documentationUrl?: string,
): void {
	mockGitHubRepositoryJson(
		fullName,
		path,
		createGitHubNotFoundFixture(
			documentationUrl ? { documentation_url: documentationUrl } : {},
		),
		{ status: 404 },
	);
}
