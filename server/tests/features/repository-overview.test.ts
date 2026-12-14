import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubRepositoryFixture,
	createRepositoryOverviewFixture,
} from "../fixtures/repository.ts";
import {
	mockGitHubRepository,
	mockGitHubRepositoryNotFound,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/overview", () => {
	const app = createApp();

	it("returns a high-level overview when a valid owner and repository are provided", async () => {
		mockGitHubRepository(createGitHubRepositoryFixture());

		const response = await request(app).get("/octocat/hello-world/overview");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryOverviewFixture());
	});

	it("returns null for unset optional repository fields", async () => {
		mockGitHubRepository(
			createGitHubRepositoryFixture({
				name: "minimal-repo",
				full_name: "octocat/minimal-repo",
				html_url: "https://github.com/octocat/minimal-repo",
				description: null,
				homepage: null,
				language: null,
				license: null,
				topics: [],
				archived: true,
				fork: true,
			}),
		);

		const response = await request(app).get("/octocat/minimal-repo/overview");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryOverviewFixture({
				name: "minimal-repo",
				fullName: "octocat/minimal-repo",
				url: "https://github.com/octocat/minimal-repo",
				description: null,
				homepage: null,
				language: null,
				topics: [],
				license: null,
				isArchived: true,
				isFork: true,
			}),
		);
	});

	it("responds with repository not found when an incorrect owner and repository are provided", async () => {
		mockGitHubRepositoryNotFound("unknown-owner/unknown-repo");

		const response = await request(app).get(
			"/unknown-owner/unknown-repo/overview",
		);

		expect(response.status).toBe(404);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual({ error: "Repository not found" });
	});
});
