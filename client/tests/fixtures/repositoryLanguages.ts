import type { components } from "../../src/types/api";

export type RepositoryLanguages = components["schemas"]["RepositoryLanguages"];
export type RepositoryLanguage = RepositoryLanguages["languages"][number];

export const repositoryLanguagesFixture = {
  totalBytes: 10000,
  languages: [
    {
      name: "TypeScript",
      bytes: 6540,
      percentage: 65.4,
    },
    {
      name: "CSS",
      bytes: 2460,
      percentage: 24.6,
    },
    {
      name: "HTML",
      bytes: 1000,
      percentage: 10,
    },
  ],
} satisfies RepositoryLanguages;

export function createRepositoryLanguages(
  overrides: Partial<RepositoryLanguages> = {},
): RepositoryLanguages {
  return {
    ...repositoryLanguagesFixture,
    ...overrides,
  };
}
