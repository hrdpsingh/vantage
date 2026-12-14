import { describe, expect, it } from "vitest";
import {
	expectBadRequestJsonResponse,
	getRepositoryEndpoint,
} from "../helpers/api.ts";
import { spyOnGitHubRequests } from "../helpers/github.ts";

const VALID_OWNER = "octocat";
const VALID_REPOSITORY = "hello-world";

interface InvalidRepositoryParamsCase {
	label: string;
	owner: string;
	repository: string;
}

function createOwnerCase(
	label: string,
	owner: string,
): InvalidRepositoryParamsCase {
	return { label, owner, repository: VALID_REPOSITORY };
}

function createRepositoryCase(
	label: string,
	repository: string,
): InvalidRepositoryParamsCase {
	return { label, owner: VALID_OWNER, repository };
}

const REPOSITORY_ENDPOINT_SUFFIXES = [
	"/overview",
	"/languages",
	"/commits/frequency",
	"/commits/activity",
	"/health",
	"/contributors",
] as const;

const ENCODED_DOT_SEGMENT_CASES: readonly InvalidRepositoryParamsCase[] = [
	createOwnerCase("encoded single-dot owner", "%2e"),
	createOwnerCase("encoded double-dot owner", "%2e%2e"),
	createRepositoryCase("encoded single-dot repository", "%2e"),
	createRepositoryCase("encoded double-dot repository", "%2e%2e"),
];

const ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES: readonly InvalidRepositoryParamsCase[] =
	[
		createOwnerCase("uppercase encoded single-dot owner", "%2E"),
		createOwnerCase("uppercase encoded double-dot owner", "%2E%2E"),
		createOwnerCase("partially encoded double-dot owner (.%2e)", ".%2e"),
		createOwnerCase("partially encoded double-dot owner (%2e.)", "%2e."),
		createRepositoryCase("uppercase encoded single-dot repository", "%2E"),
		createRepositoryCase("uppercase encoded double-dot repository", "%2E%2E"),
		createRepositoryCase(
			"partially encoded double-dot repository (.%2e)",
			".%2e",
		),
		createRepositoryCase(
			"partially encoded double-dot repository (%2e.)",
			"%2e.",
		),
		{
			label: "encoded dot-segments for both owner and repository",
			owner: "%2e",
			repository: "%2e%2e",
		},
	];

async function expectRejectedRepositoryRequest(
	owner: string,
	repository: string,
	suffix: string,
): Promise<void> {
	const onGitHubRequest = spyOnGitHubRequests();

	const response = await getRepositoryEndpoint(
		`/${owner}/${repository}${suffix}`,
	);

	expect(onGitHubRequest).not.toHaveBeenCalled();
	expectBadRequestJsonResponse(response);
}

describe("Repository endpoint parameter validation", () => {
	describe.each(REPOSITORY_ENDPOINT_SUFFIXES)(
		"GET /:owner/:repository%s",
		(suffix) => {
			it.each(ENCODED_DOT_SEGMENT_CASES)(
				"responds with 400 Bad Request JSON and makes no outbound GitHub request for $label",
				async ({ owner, repository }) => {
					await expectRejectedRepositoryRequest(owner, repository, suffix);
				},
			);
		},
	);

	it.each(ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES)(
		"rejects $label with 400 Bad Request JSON and makes no outbound GitHub request",
		async ({ owner, repository }) => {
			await expectRejectedRepositoryRequest(owner, repository, "/overview");
		},
	);
});
