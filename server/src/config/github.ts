import { Octokit } from "octokit";

export type GitHubClient = Octokit;

export function createGitHubClient(): GitHubClient {
	return new Octokit();
}
