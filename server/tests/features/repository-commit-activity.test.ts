import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubRepositoryCommitActivityFixture,
	createRepositoryCommitActivityFixture,
} from "../fixtures/repository.ts";
import {
	mockGitHubRepositoryCommitActivity,
	mockGitHubRepositoryCommitActivityEmpty,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/commits/activity", () => {
	const app = createApp();

	it("returns weekly commit counts over the previous year when a valid owner and repository are provided", async () => {
		mockGitHubRepositoryCommitActivity(
			"octocat/hello-world",
			createGitHubRepositoryCommitActivityFixture(),
		);

		const response = await request(app).get(
			"/octocat/hello-world/commits/activity",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryCommitActivityFixture());
	});

	it("returns weekly commit counts sorted chronologically by week", async () => {
		mockGitHubRepositoryCommitActivity("octocat/unordered-repo", [
			{
				days: [2, 1, 0, 1, 0, 0, 0],
				total: 4,
				week: Date.UTC(2026, 11, 13) / 1000,
			},
			{
				days: [0, 0, 0, 0, 0, 0, 0],
				total: 0,
				week: Date.UTC(2026, 10, 29) / 1000,
			},
			{
				days: [0, 2, 3, 0, 1, 1, 0],
				total: 7,
				week: Date.UTC(2026, 11, 6) / 1000,
			},
		]);

		const response = await request(app).get(
			"/octocat/unordered-repo/commits/activity",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual({
			totalCommits: 11,
			weeks: [
				{ week: "2026-11-29T00:00:00.000Z", commits: 0 },
				{ week: "2026-12-06T00:00:00.000Z", commits: 7 },
				{ week: "2026-12-13T00:00:00.000Z", commits: 4 },
			],
		});
	});

	it("returns an empty weekly commit activity when a repository has no commits", async () => {
		mockGitHubRepositoryCommitActivityEmpty("octocat/empty-repo");

		const response = await request(app).get(
			"/octocat/empty-repo/commits/activity",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryCommitActivityFixture([]));
	});
});
