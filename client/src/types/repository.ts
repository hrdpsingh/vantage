import type { components } from "./api";

export type RepositoryOverview = components["schemas"]["RepositoryOverview"];
export type RepositoryHealth = components["schemas"]["RepositoryHealth"];
export type RepositoryContributors = components["schemas"]["RepositoryContributors"];
export type RepositoryLanguages = components["schemas"]["RepositoryLanguages"];
export type RepositoryCommitFrequency = components["schemas"]["RepositoryCommitFrequency"];
export type RepositoryCommitActivity = components["schemas"]["RepositoryCommitActivity"];

export type Contributor = RepositoryContributors["contributors"][number];
export type CommitDay = RepositoryCommitFrequency["days"][number]["day"];
export type RepositoryLanguage = RepositoryLanguages["languages"][number];
