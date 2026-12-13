import { HttpResponse, http } from "msw";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import { createGitHubRepositoryFixture } from "../fixtures/repository.ts";
import { mockServer } from "../setup.ts";

describe("GET /:owner/:repository/overview", () => {
	it("returns a high-level overview when a valid owner and repository are provided", async () => {
		const githubRepository = createGitHubRepositoryFixture();

		mockServer.use(
			http.get("https://api.github.com/repos/octocat/hello-world", () => {
				return HttpResponse.json(githubRepository);
			}),
		);

		const app = createApp();
		const response = await request(app).get("/octocat/hello-world/overview");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual({
			name: "hello-world",
			fullName: "octocat/hello-world",
			owner: "octocat",
			ownerAvatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
			description: "My first repository on GitHub!",
			url: "https://github.com/octocat/hello-world",
			homepage: "https://octocat.github.io/hello-world",
			language: "TypeScript",
			topics: ["dashboard", "github"],
			license: "MIT License",
			defaultBranch: "main",
			stars: 1200,
			forks: 340,
			watchers: 85,
			openIssues: 12,
			isArchived: false,
			isFork: false,
			createdAt: "2020-01-15T10:30:00Z",
			updatedAt: "2026-12-01T14:20:00Z",
			pushedAt: "2026-12-10T09:45:00Z",
		});
	});

	it("returns null for unset optional repository fields", async () => {
		const githubRepository = createGitHubRepositoryFixture({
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
		});

		mockServer.use(
			http.get("https://api.github.com/repos/octocat/minimal-repo", () => {
				return HttpResponse.json(githubRepository);
			}),
		);

		const app = createApp();
		const response = await request(app).get("/octocat/minimal-repo/overview");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual({
			name: "minimal-repo",
			fullName: "octocat/minimal-repo",
			owner: "octocat",
			ownerAvatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
			description: null,
			url: "https://github.com/octocat/minimal-repo",
			homepage: null,
			language: null,
			topics: [],
			license: null,
			defaultBranch: "main",
			stars: 1200,
			forks: 340,
			watchers: 85,
			openIssues: 12,
			isArchived: true,
			isFork: true,
			createdAt: "2020-01-15T10:30:00Z",
			updatedAt: "2026-12-01T14:20:00Z",
			pushedAt: "2026-12-10T09:45:00Z",
		});
	});
});
