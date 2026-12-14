export interface RepositoryOverview {
	name: string;
	fullName: string;
	owner: string;
	ownerAvatarUrl: string;
	description: string | null;
	url: string;
	homepage: string | null;
	language: string | null;
	topics: string[];
	license: string | null;
	defaultBranch: string;
	stars: number;
	forks: number;
	watchers: number;
	openIssues: number;
	isArchived: boolean;
	isFork: boolean;
	createdAt: string;
	updatedAt: string;
	pushedAt: string;
}

export interface LanguageUsage {
	name: string;
	bytes: number;
	percentage: number;
}

export interface RepositoryLanguages {
	totalBytes: number;
	languages: LanguageUsage[];
}

export const DAYS_OF_WEEK = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const HOURS_PER_DAY = 24;

export interface DailyCommitFrequency {
	day: DayOfWeek;
	hours: number[];
}

export interface RepositoryCommitFrequency {
	totalCommits: number;
	days: DailyCommitFrequency[];
}

export interface WeeklyCommitActivity {
	week: string;
	commits: number;
}

export interface RepositoryCommitActivity {
	totalCommits: number;
	weeks: WeeklyCommitActivity[];
}

export interface RepositoryHealthCodeOfConduct {
	name: string;
	url: string | null;
}

export interface RepositoryHealthLicense {
	name: string;
	spdxId: string | null;
	url: string | null;
}

export interface RepositoryHealthFiles {
	readme: string | null;
	contributing: string | null;
	issueTemplate: string | null;
	pullRequestTemplate: string | null;
	codeOfConduct: RepositoryHealthCodeOfConduct | null;
	license: RepositoryHealthLicense | null;
}

export interface RepositoryHealth {
	healthPercentage: number;
	description: string | null;
	documentation: string | null;
	updatedAt: string | null;
	files: RepositoryHealthFiles;
}

export interface RepositoryContributor {
	username: string;
	avatarUrl: string | null;
	url: string | null;
	type: string;
	contributions: number;
}

export interface RepositoryContributors {
	contributors: RepositoryContributor[];
}

export class RepositoryNotFoundError extends Error {
	constructor(cause?: unknown) {
		super("Repository not found", { cause });
		this.name = "RepositoryNotFoundError";
	}
}
