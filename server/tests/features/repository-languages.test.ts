import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubRepositoryLanguagesFixture,
	createRepositoryLanguagesFixture,
} from "../fixtures/repository.ts";
import {
	mockGitHubRepositoryLanguages,
	mockGitHubRepositoryNotFound,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/languages", () => {
	const app = createApp();

	it("returns a language usage breakdown sorted by bytes descending when a valid owner and repository are provided", async () => {
		mockGitHubRepositoryLanguages(
			"octocat/hello-world",
			createGitHubRepositoryLanguagesFixture(),
		);

		const response = await request(app).get("/octocat/hello-world/languages");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryLanguagesFixture());
	});

	it("rounds language usage percentages to two decimal places", async () => {
		mockGitHubRepositoryLanguages(
			"octocat/uneven-repo",
			createGitHubRepositoryLanguagesFixture({
				TypeScript: 2,
				JavaScript: 1,
			}),
		);

		const response = await request(app).get("/octocat/uneven-repo/languages");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryLanguagesFixture({
				totalBytes: 3,
				languages: [
					{ name: "TypeScript", bytes: 2, percentage: 66.67 },
					{ name: "JavaScript", bytes: 1, percentage: 33.33 },
				],
			}),
		);
	});

	it("returns an empty language breakdown when a repository has no detected languages", async () => {
		mockGitHubRepositoryLanguages(
			"octocat/empty-repo",
			createGitHubRepositoryLanguagesFixture({}),
		);

		const response = await request(app).get("/octocat/empty-repo/languages");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryLanguagesFixture({
				totalBytes: 0,
				languages: [],
			}),
		);
	});

	it("responds with repository not found when an incorrect owner and repository are provided", async () => {
		mockGitHubRepositoryNotFound(
			"unknown-owner/unknown-repo",
			"/languages",
			"https://docs.github.com/rest/repos/repos#list-repository-languages",
		);

		const response = await request(app).get(
			"/unknown-owner/unknown-repo/languages",
		);

		expect(response.status).toBe(404);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual({ error: "Repository not found" });
	});
});
