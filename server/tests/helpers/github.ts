import { HttpResponse, http } from "msw";
import {
	createGitHubNotFoundFixture,
	type GitHubRepositoryCommunityProfileFixture,
	type GitHubRepositoryFixture,
	type GitHubRepositoryLanguagesFixture,
	type GitHubRepositoryPunchCardFixture,
} from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

const GITHUB_API_BASE_URL = "https://api.github.com";

function mockGitHubRepositoryEndpoint(
	fullName: string,
	path: string,
	resolver: () => Response,
): void {
	mockServer.use(
		http.get(`${GITHUB_API_BASE_URL}/repos/${fullName}${path}`, resolver),
	);
}

export function mockGitHubRepository(
	repository: GitHubRepositoryFixture,
): void {
	mockGitHubRepositoryEndpoint(repository.full_name, "", () =>
		HttpResponse.json(repository),
	);
}

export function mockGitHubRepositoryLanguages(
	fullName: string,
	languages: GitHubRepositoryLanguagesFixture,
): void {
	mockGitHubRepositoryEndpoint(fullName, "/languages", () =>
		HttpResponse.json(languages),
	);
}

export function mockGitHubRepositoryPunchCard(
	fullName: string,
	punchCard: GitHubRepositoryPunchCardFixture,
): void {
	mockGitHubRepositoryEndpoint(fullName, "/stats/punch_card", () =>
		HttpResponse.json(punchCard),
	);
}

export function mockGitHubRepositoryPunchCardEmpty(fullName: string): void {
	mockGitHubRepositoryEndpoint(
		fullName,
		"/stats/punch_card",
		() => new HttpResponse(null, { status: 204 }),
	);
}

export function mockGitHubRepositoryCommunityProfile(
	fullName: string,
	communityProfile: GitHubRepositoryCommunityProfileFixture,
): void {
	mockGitHubRepositoryEndpoint(fullName, "/community/profile", () =>
		HttpResponse.json(communityProfile),
	);
}

export function mockGitHubRepositoryNotFound(
	fullName: string,
	path = "",
	documentationUrl?: string,
): void {
	mockGitHubRepositoryEndpoint(fullName, path, () =>
		HttpResponse.json(
			createGitHubNotFoundFixture(
				documentationUrl ? { documentation_url: documentationUrl } : {},
			),
			{ status: 404 },
		),
	);
}
