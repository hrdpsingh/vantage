import { HttpResponse, http } from "msw";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubRepositoryPunchCardFixture,
	createRepositoryCommitFrequencyFixture,
	type GitHubRepositoryPunchCardFixture,
} from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

function mockGitHubRepositoryPunchCard(
	fullName: string,
	punchCard: GitHubRepositoryPunchCardFixture,
): void {
	mockServer.use(
		http.get(
			`https://api.github.com/repos/${fullName}/stats/punch_card`,
			() => {
				return HttpResponse.json(punchCard);
			},
		),
	);
}

function mockGitHubRepositoryPunchCardEmpty(fullName: string): void {
	mockServer.use(
		http.get(
			`https://api.github.com/repos/${fullName}/stats/punch_card`,
			() => {
				return new HttpResponse(null, { status: 204 });
			},
		),
	);
}

describe("GET /:owner/:repository/commits/frequency", () => {
	const app = createApp();

	it("returns hourly commit frequency grouped into seven daily buckets when a valid owner and repository are provided", async () => {
		mockGitHubRepositoryPunchCard(
			"octocat/hello-world",
			createGitHubRepositoryPunchCardFixture(),
		);

		const response = await request(app).get(
			"/octocat/hello-world/commits/frequency",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryCommitFrequencyFixture());
	});

	it("places commit counts into the matching day and hour buckets regardless of tuple order", async () => {
		mockGitHubRepositoryPunchCard("octocat/unordered-repo", [
			[6, 23, 4],
			[0, 0, 2],
			[3, 12, 7],
		]);

		const response = await request(app).get(
			"/octocat/unordered-repo/commits/frequency",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryCommitFrequencyFixture([
				[0, 0, 2],
				[3, 12, 7],
				[6, 23, 4],
			]),
		);
	});

	it("returns zeroed hourly commit buckets when a repository has no commits", async () => {
		mockGitHubRepositoryPunchCardEmpty("octocat/empty-repo");

		const response = await request(app).get(
			"/octocat/empty-repo/commits/frequency",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryCommitFrequencyFixture([]));
	});
});
