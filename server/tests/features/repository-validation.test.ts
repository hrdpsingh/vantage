import { describe, expect, it } from "vitest";
import { REPOSITORY_ROUTES } from "../../src/routes/repository.ts";
import { expectBadRequestJsonResponse, getRepositoryEndpoint } from "../helpers/api.ts";
import { spyOnGitHubRequests } from "../helpers/github.ts";
import scenarios from "../scenarios.json" with { type: "json" };

const VALID_OWNER = "octocat";
const VALID_REPOSITORY = "hello-world";

interface InvalidRepositoryParamsCase {
  label: string;
  owner: string;
  repository: string;
}

function createSegmentCases(
  segments: ReadonlyArray<readonly [description: string, segment: string]>,
): InvalidRepositoryParamsCase[] {
  return [
    ...segments.map(([description, owner]) => ({
      label: `${description} owner`,
      owner,
      repository: VALID_REPOSITORY,
    })),
    ...segments.map(([description, repository]) => ({
      label: `${description} repository`,
      owner: VALID_OWNER,
      repository,
    })),
  ];
}

const REPOSITORY_ENDPOINT_SUFFIXES = REPOSITORY_ROUTES.map((route) => route.path);

const ENCODED_DOT_SEGMENT_CASES: readonly InvalidRepositoryParamsCase[] = createSegmentCases([
  ["encoded single-dot", "%2e"],
  ["encoded double-dot", "%2e%2e"],
]);

const ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES: readonly InvalidRepositoryParamsCase[] = [
  ...createSegmentCases([
    ["uppercase encoded single-dot", "%2E"],
    ["uppercase encoded double-dot", "%2E%2E"],
    ["partially encoded double-dot (.%2e)", ".%2e"],
    ["partially encoded double-dot (%2e.)", "%2e."],
  ]),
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

  const response = await getRepositoryEndpoint(`/${owner}/${repository}${suffix}`);

  expect(onGitHubRequest).not.toHaveBeenCalled();
  expectBadRequestJsonResponse(response);
}

describe(scenarios["8"], () => {
  describe.each(REPOSITORY_ENDPOINT_SUFFIXES)("GET /:owner/:repository%s", (suffix) => {
    it.each(ENCODED_DOT_SEGMENT_CASES)(
      "responds with 400 Bad Request JSON and makes no outbound GitHub request for $label",
      async ({ owner, repository }) => {
        await expectRejectedRepositoryRequest(owner, repository, suffix);
      },
    );
  });

  it.each(ALTERNATIVE_ENCODED_DOT_SEGMENT_CASES)(
    "rejects $label with 400 Bad Request JSON and makes no outbound GitHub request",
    async ({ owner, repository }) => {
      await expectRejectedRepositoryRequest(owner, repository, "/overview");
    },
  );
});
