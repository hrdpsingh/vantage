import type { RepositoryResponse } from "../src/utils/api";

const DEFAULT_REPOSITORY_RESPONSE: RepositoryResponse = {
  logo: "https://avatars.githubusercontent.com/u/583231?v=4",
  name: "Hello-World",
  stars: 4060,
  issue_count: 7642,
  fork_count: 7958,
  repository_link: "https://github.com/octocat/Hello-World",
  repository_size: 1,
};

export function createRepositoryResponse(
  overrides: Partial<RepositoryResponse> = {},
): RepositoryResponse {
  return {
    ...DEFAULT_REPOSITORY_RESPONSE,
    ...overrides,
  };
}
