import type { components } from "../../src/types/api";

export type RepositoryHealth = components["schemas"]["RepositoryHealth"];

export const repositoryHealthFixture = {
  healthPercentage: 100,
  description: "My first repository on GitHub!",
  documentation: "https://octocat.github.io/hello-world/docs",
  updatedAt: "2025-11-15T12:00:00Z",
  files: {
    readme: "https://github.com/octocat/hello-world/blob/main/README.md",
    contributing: "https://github.com/octocat/hello-world/blob/main/CONTRIBUTING.md",
    issueTemplate: "https://github.com/octocat/hello-world/blob/main/.github/ISSUE_TEMPLATE.md",
    pullRequestTemplate:
      "https://github.com/octocat/hello-world/blob/main/.github/PULL_REQUEST_TEMPLATE.md",
    codeOfConduct: {
      name: "Contributor Covenant",
      url: "https://github.com/octocat/hello-world/blob/main/CODE_OF_CONDUCT.md",
    },
    license: {
      name: "MIT License",
      spdxId: "MIT",
      url: "https://github.com/octocat/hello-world/blob/main/LICENSE",
    },
  },
} satisfies RepositoryHealth;

export interface RepositoryHealthOverrides extends Partial<Omit<RepositoryHealth, "files">> {
  files?: Partial<RepositoryHealth["files"]>;
}

export function createRepositoryHealth({
  files,
  ...overrides
}: RepositoryHealthOverrides = {}): RepositoryHealth {
  return {
    ...repositoryHealthFixture,
    ...overrides,
    files: {
      ...repositoryHealthFixture.files,
      ...files,
    },
  };
}
