import { HttpResponse, http } from "msw";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubNotFoundFixture,
	createGitHubRepositoryFixture,
	createRepositoryOverviewFixture,
	type GitHubRepositoryFixture,
} from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

function mockGitHubRepository(repository: GitHubRepositoryFixture): void {
	mockServer.use(
		http.get(`https://api.github.com/repos/${repository.full_name}`, () => {
			return HttpResponse.json(repository);
		}),
	);
}

function mockGitHubRepositoryNotFound(fullName: string): void {
	mockServer.use(
		http.get(`https://api.github.com/repos/${fullName}`, () => {
			return HttpResponse.json(createGitHubNotFoundFixture(), { status: 404 });
		}),
	);
}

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
