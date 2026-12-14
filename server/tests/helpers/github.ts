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
const PUNCH_CARD_PATH = "/stats/punch_card";
const COMMIT_ACTIVITY_PATH = "/stats/commit_activity";
const CONTRIBUTORS_PATH = "/contributors";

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
	mockGitHubRepositoryJson(repository.full_name, "", repository);
}

export function mockGitHubRepositoryLanguages(
	fullName: string,
	languages: GitHubRepositoryLanguagesFixture,
): void {
	mockGitHubRepositoryJson(fullName, "/languages", languages);
}

export function mockGitHubRepositoryPunchCard(
	fullName: string,
	punchCard: GitHubRepositoryPunchCardFixture,
): void {
	mockGitHubRepositoryJson(fullName, PUNCH_CARD_PATH, punchCard);
}

export function mockGitHubRepositoryPunchCardEmpty(fullName: string): void {
	mockGitHubRepositoryNoContent(fullName, PUNCH_CARD_PATH);
}

export function mockGitHubRepositoryCommitActivity(
	fullName: string,
	commitActivity: GitHubRepositoryCommitActivityFixture,
): void {
	mockGitHubRepositoryJson(fullName, COMMIT_ACTIVITY_PATH, commitActivity);
}

export function mockGitHubRepositoryCommitActivityEmpty(
	fullName: string,
): void {
	mockGitHubRepositoryNoContent(fullName, COMMIT_ACTIVITY_PATH);
}

export function mockGitHubRepositoryCommunityProfile(
	fullName: string,
	communityProfile: GitHubRepositoryCommunityProfileFixture,
): void {
	mockGitHubRepositoryJson(fullName, "/community/profile", communityProfile);
}

export function mockGitHubRepositoryContributors(
	fullName: string,
	contributors: GitHubRepositoryContributorsFixture,
): void {
	mockGitHubRepositoryJson(fullName, CONTRIBUTORS_PATH, contributors);
}

export function mockGitHubRepositoryContributorsEmpty(fullName: string): void {
	mockGitHubRepositoryNoContent(fullName, CONTRIBUTORS_PATH);
}

export function mockGitHubRepositoryNotFound(
	fullName: string,
	path = "",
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
