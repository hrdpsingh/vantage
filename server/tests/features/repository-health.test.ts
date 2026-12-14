import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubRepositoryCommunityProfileFixture,
	createRepositoryHealthFixture,
} from "../fixtures/repository.ts";
import { mockGitHubRepositoryCommunityProfile } from "../helpers/github.ts";

describe("GET /:owner/:repository/health", () => {
	const app = createApp();

	it("returns a repository health check when a valid owner and repository are provided", async () => {
		mockGitHubRepositoryCommunityProfile(
			"octocat/hello-world",
			createGitHubRepositoryCommunityProfileFixture(),
		);

		const response = await request(app).get("/octocat/hello-world/health");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryHealthFixture());
	});

	it("returns null for missing optional fields and community health files", async () => {
		mockGitHubRepositoryCommunityProfile(
			"octocat/minimal-repo",
			createGitHubRepositoryCommunityProfileFixture({
				health_percentage: 0,
				description: null,
				documentation: null,
				updated_at: null,
				files: {
					code_of_conduct: null,
					code_of_conduct_file: null,
					license: null,
					contributing: null,
					readme: null,
					issue_template: null,
					pull_request_template: null,
				},
			}),
		);

		const response = await request(app).get("/octocat/minimal-repo/health");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryHealthFixture({
				healthPercentage: 0,
				description: null,
				documentation: null,
				updatedAt: null,
				files: {
					readme: null,
					contributing: null,
					issueTemplate: null,
					pullRequestTemplate: null,
					codeOfConduct: null,
					license: null,
				},
			}),
		);
	});

	it("falls back to the code of conduct file url and handles an omitted license url", async () => {
		mockGitHubRepositoryCommunityProfile(
			"octocat/partial-repo",
			createGitHubRepositoryCommunityProfileFixture({
				health_percentage: 62,
				documentation: null,
				files: {
					readme: {
						url: "https://api.github.com/repos/octocat/partial-repo/contents/README.md",
						html_url:
							"https://github.com/octocat/partial-repo/blob/main/README.md",
					},
					code_of_conduct: {
						key: "other",
						name: "Other",
						url: "https://api.github.com/repos/octocat/partial-repo/community/code_of_conduct",
						html_url: null,
					},
					code_of_conduct_file: {
						url: "https://api.github.com/repos/octocat/partial-repo/contents/CODE_OF_CONDUCT.md",
						html_url:
							"https://github.com/octocat/partial-repo/blob/main/CODE_OF_CONDUCT.md",
					},
					license: {
						key: "other",
						name: "Other",
						spdx_id: null,
						url: null,
						node_id: "MDc6TGljZW5zZTA=",
					},
					contributing: null,
					issue_template: null,
					pull_request_template: null,
				},
			}),
		);

		const response = await request(app).get("/octocat/partial-repo/health");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryHealthFixture({
				healthPercentage: 62,
				documentation: null,
				files: {
					readme: "https://github.com/octocat/partial-repo/blob/main/README.md",
					contributing: null,
					issueTemplate: null,
					pullRequestTemplate: null,
					codeOfConduct: {
						name: "Other",
						url: "https://github.com/octocat/partial-repo/blob/main/CODE_OF_CONDUCT.md",
					},
					license: {
						name: "Other",
						spdxId: null,
						url: null,
					},
				},
			}),
		);
	});
});
