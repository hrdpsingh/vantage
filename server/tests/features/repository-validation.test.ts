import { describe, expect, it } from "vitest";
import {
	expectBadRequestJsonResponse,
	getRepositoryEndpoint,
} from "../helpers/api.ts";
import { spyOnGitHubRequests } from "../helpers/github.ts";

const REPOSITORY_ENDPOINT_SUFFIXES = [
	"/overview",
	"/languages",
	"/commits/frequency",
	"/commits/activity",
	"/health",
	"/contributors",
] as const;

const ENCODED_DOT_SEGMENT_CASES = [
	{
		label: "encoded single-dot owner",
		owner: "%2e",
		repository: "hello-world",
	},
	{
		label: "encoded double-dot owner",
		owner: "%2e%2e",
		repository: "hello-world",
	},
	{
		label: "encoded single-dot repository",
		owner: "octocat",
		repository: "%2e",
	},
	{
		label: "encoded double-dot repository",
		owner: "octocat",
		repository: "%2e%2e",
	},
] as const;

const ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES = [
	{
		label: "uppercase encoded single-dot owner",
		owner: "%2E",
		repository: "hello-world",
	},
	{
		label: "uppercase encoded double-dot owner",
		owner: "%2E%2E",
		repository: "hello-world",
	},
	{
		label: "partially encoded double-dot owner (.%2e)",
		owner: ".%2e",
		repository: "hello-world",
	},
	{
		label: "partially encoded double-dot owner (%2e.)",
		owner: "%2e.",
		repository: "hello-world",
	},
	{
		label: "uppercase encoded single-dot repository",
		owner: "octocat",
		repository: "%2E",
	},
	{
		label: "uppercase encoded double-dot repository",
		owner: "octocat",
		repository: "%2E%2E",
	},
	{
		label: "partially encoded double-dot repository (.%2e)",
		owner: "octocat",
		repository: ".%2e",
	},
	{
		label: "partially encoded double-dot repository (%2e.)",
		owner: "octocat",
		repository: "%2e.",
	},
	{
		label: "encoded dot-segments for both owner and repository",
		owner: "%2e",
		repository: "%2e%2e",
	},
] as const;

describe("Repository endpoint parameter validation", () => {
	describe.each(REPOSITORY_ENDPOINT_SUFFIXES)(
		"GET /:owner/:repository%s",
		(suffix) => {
			it.each(ENCODED_DOT_SEGMENT_CASES)(
				"responds with 400 Bad Request JSON and makes no outbound GitHub request for $label",
				async ({ owner, repository }) => {
					const onGitHubRequest = spyOnGitHubRequests();

					const response = await getRepositoryEndpoint(
						`/${owner}/${repository}${suffix}`,
					);

					expect(onGitHubRequest).not.toHaveBeenCalled();
					expectBadRequestJsonResponse(response);
				},
			);
		},
	);

	it.each(ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES)(
		"rejects $label with 400 Bad Request JSON and makes no outbound GitHub request",
		async ({ owner, repository }) => {
			const onGitHubRequest = spyOnGitHubRequests();

			const response = await getRepositoryEndpoint(
				`/${owner}/${repository}/overview`,
			);

			expect(onGitHubRequest).not.toHaveBeenCalled();
			expectBadRequestJsonResponse(response);
		},
	);
});
