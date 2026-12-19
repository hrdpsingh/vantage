import { z } from "zod";

const nullableStringSchema = z.string().nullable();
const nonNegativeIntSchema = z.number().int().nonnegative();
const percentageSchema = z.number().min(0).max(100);

const repositoryPathSegmentSchema = z
  .string()
  .min(1)
  .refine((value) => value !== "." && value !== "..");

export const repositoryParamsSchema = z.object({
  owner: repositoryPathSegmentSchema,
  repository: repositoryPathSegmentSchema,
});

export type RepositoryParams = z.infer<typeof repositoryParamsSchema>;

export const repositoryOverviewSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  owner: z.string(),
  ownerAvatarUrl: z.string(),
  description: nullableStringSchema,
  url: z.string(),
  homepage: nullableStringSchema,
  language: nullableStringSchema,
  topics: z.array(z.string()),
  license: nullableStringSchema,
  defaultBranch: z.string(),
  stars: nonNegativeIntSchema,
  forks: nonNegativeIntSchema,
  watchers: nonNegativeIntSchema,
  openIssues: nonNegativeIntSchema,
  isArchived: z.boolean(),
  isFork: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  pushedAt: z.string(),
});

export type RepositoryOverview = z.infer<typeof repositoryOverviewSchema>;

export const languageUsageSchema = z.object({
  name: z.string(),
  bytes: nonNegativeIntSchema,
  percentage: percentageSchema,
});

export type LanguageUsage = z.infer<typeof languageUsageSchema>;

export const repositoryLanguagesSchema = z.object({
  totalBytes: nonNegativeIntSchema,
  languages: z.array(languageUsageSchema),
});

export type RepositoryLanguages = z.infer<typeof repositoryLanguagesSchema>;

export const DAYS_OF_WEEK = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export const dayOfWeekSchema = z.enum(DAYS_OF_WEEK);

export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;

export const HOURS_PER_DAY = 24;

export const dailyCommitFrequencySchema = z.object({
  day: dayOfWeekSchema,
  hours: z.array(nonNegativeIntSchema).length(HOURS_PER_DAY),
});

export type DailyCommitFrequency = z.infer<typeof dailyCommitFrequencySchema>;

export const repositoryCommitFrequencySchema = z.object({
  totalCommits: nonNegativeIntSchema,
  days: z.array(dailyCommitFrequencySchema).length(DAYS_OF_WEEK.length),
});

export type RepositoryCommitFrequency = z.infer<typeof repositoryCommitFrequencySchema>;

export const weeklyCommitActivitySchema = z.object({
  week: z.string(),
  commits: nonNegativeIntSchema,
});

export type WeeklyCommitActivity = z.infer<typeof weeklyCommitActivitySchema>;

export const repositoryCommitActivitySchema = z.object({
  totalCommits: nonNegativeIntSchema,
  weeks: z.array(weeklyCommitActivitySchema),
});

export type RepositoryCommitActivity = z.infer<typeof repositoryCommitActivitySchema>;

export const repositoryHealthCodeOfConductSchema = z.object({
  name: z.string(),
  url: nullableStringSchema,
});

export type RepositoryHealthCodeOfConduct = z.infer<typeof repositoryHealthCodeOfConductSchema>;

export const repositoryHealthLicenseSchema = z.object({
  name: z.string(),
  spdxId: nullableStringSchema,
  url: nullableStringSchema,
});

export type RepositoryHealthLicense = z.infer<typeof repositoryHealthLicenseSchema>;

export const repositoryHealthFilesSchema = z.object({
  readme: nullableStringSchema,
  contributing: nullableStringSchema,
  issueTemplate: nullableStringSchema,
  pullRequestTemplate: nullableStringSchema,
  codeOfConduct: repositoryHealthCodeOfConductSchema.nullable(),
  license: repositoryHealthLicenseSchema.nullable(),
});

export type RepositoryHealthFiles = z.infer<typeof repositoryHealthFilesSchema>;

export const repositoryHealthSchema = z.object({
  healthPercentage: percentageSchema,
  description: nullableStringSchema,
  documentation: nullableStringSchema,
  updatedAt: nullableStringSchema,
  files: repositoryHealthFilesSchema,
});

export type RepositoryHealth = z.infer<typeof repositoryHealthSchema>;

export const repositoryContributorSchema = z.object({
  username: z.string(),
  avatarUrl: nullableStringSchema,
  url: nullableStringSchema,
  type: z.string(),
  contributions: nonNegativeIntSchema,
});

export type RepositoryContributor = z.infer<typeof repositoryContributorSchema>;

export const repositoryContributorsSchema = z.object({
  contributors: z.array(repositoryContributorSchema),
});

export type RepositoryContributors = z.infer<typeof repositoryContributorsSchema>;

export const errorResponseSchema = z.object({
  error: z.string(),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;

export interface GitHubRateLimit {
  readonly limit: string;
  readonly remaining: string;
}

export const REPOSITORY_NOT_FOUND_MESSAGE = "Repository not found";

export class RepositoryNotFoundError extends Error {
  readonly rateLimit?: GitHubRateLimit;

  constructor(cause?: unknown, rateLimit?: GitHubRateLimit) {
    super(REPOSITORY_NOT_FOUND_MESSAGE, { cause });
    this.name = "RepositoryNotFoundError";
    this.rateLimit = rateLimit;
  }
}
