import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.ts";
import {
	createGitHubContributorFixture,
	createGitHubRepositoryContributorsFixture,
	createRepositoryContributorsFixture,
} from "../fixtures/repository.ts";
import {
	mockGitHubRepositoryContributors,
	mockGitHubRepositoryContributorsEmpty,
} from "../helpers/github.ts";

describe("GET /:owner/:repository/contributors", () => {
	const app = createApp();

	it("returns top contributors and their details sorted by contributions descending when a valid owner and repository are provided", async () => {
		mockGitHubRepositoryContributors(
			"octocat/hello-world",
			createGitHubRepositoryContributorsFixture(),
		);

		const response = await request(app).get(
			"/octocat/hello-world/contributors",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryContributorsFixture());
	});

	it("sorts contributors by contributions descending and limits the response to the top ten", async () => {
		const contributorCounts = [12, 85, 3, 140, 27, 64, 9, 51, 102, 19, 38, 73];
		const githubContributors = contributorCounts.map((contributions, index) =>
			createGitHubContributorFixture({
				login: `contributor-${index + 1}`,
				id: 1000 + index,
				contributions,
			}),
		);

		mockGitHubRepositoryContributors(
			"octocat/popular-repo",
			githubContributors,
		);

		const response = await request(app).get(
			"/octocat/popular-repo/contributors",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryContributorsFixture([
				{
					username: "contributor-4",
					avatarUrl: "https://avatars.githubusercontent.com/u/1003?v=4",
					url: "https://github.com/contributor-4",
					type: "User",
					contributions: 140,
				},
				{
					username: "contributor-9",
					avatarUrl: "https://avatars.githubusercontent.com/u/1008?v=4",
					url: "https://github.com/contributor-9",
					type: "User",
					contributions: 102,
				},
				{
					username: "contributor-2",
					avatarUrl: "https://avatars.githubusercontent.com/u/1001?v=4",
					url: "https://github.com/contributor-2",
					type: "User",
					contributions: 85,
				},
				{
					username: "contributor-12",
					avatarUrl: "https://avatars.githubusercontent.com/u/1011?v=4",
					url: "https://github.com/contributor-12",
					type: "User",
					contributions: 73,
				},
				{
					username: "contributor-6",
					avatarUrl: "https://avatars.githubusercontent.com/u/1005?v=4",
					url: "https://github.com/contributor-6",
					type: "User",
					contributions: 64,
				},
				{
					username: "contributor-8",
					avatarUrl: "https://avatars.githubusercontent.com/u/1007?v=4",
					url: "https://github.com/contributor-8",
					type: "User",
					contributions: 51,
				},
				{
					username: "contributor-11",
					avatarUrl: "https://avatars.githubusercontent.com/u/1010?v=4",
					url: "https://github.com/contributor-11",
					type: "User",
					contributions: 38,
				},
				{
					username: "contributor-5",
					avatarUrl: "https://avatars.githubusercontent.com/u/1004?v=4",
					url: "https://github.com/contributor-5",
					type: "User",
					contributions: 27,
				},
				{
					username: "contributor-10",
					avatarUrl: "https://avatars.githubusercontent.com/u/1009?v=4",
					url: "https://github.com/contributor-10",
					type: "User",
					contributions: 19,
				},
				{
					username: "contributor-1",
					avatarUrl: "https://avatars.githubusercontent.com/u/1000?v=4",
					url: "https://github.com/contributor-1",
					type: "User",
					contributions: 12,
				},
			]),
		);
	});

	it("returns null for omitted optional contributor details and excludes entries without a username", async () => {
		mockGitHubRepositoryContributors("octocat/partial-repo", [
			{
				login: "octocat",
				type: "User",
				contributions: 25,
			},
			{
				type: "Anonymous",
				contributions: 10,
			},
		]);

		const response = await request(app).get(
			"/octocat/partial-repo/contributors",
		);

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(
			createRepositoryContributorsFixture([
				{
					username: "octocat",
					avatarUrl: null,
					url: null,
					type: "User",
					contributions: 25,
				},
			]),
		);
	});

	it("returns an empty contributors list when a repository has no commits", async () => {
		mockGitHubRepositoryContributorsEmpty("octocat/empty-repo");

		const response = await request(app).get("/octocat/empty-repo/contributors");

		expect(response.status).toBe(200);
		expect(response.headers["content-type"]).toMatch(/application\/json/);
		expect(response.body).toEqual(createRepositoryContributorsFixture([]));
	});
});
