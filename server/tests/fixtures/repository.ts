import type {
	RepositoryLanguages,
	RepositoryOverview,
} from "../../src/models/repository.ts";

export interface GitHubRepositoryFixture {
	id: number;
	node_id: string;
	name: string;
	full_name: string;
	private: boolean;
	owner: {
		login: string;
		id: number;
		avatar_url: string;
		html_url: string;
	};
	html_url: string;
	description: string | null;
	fork: boolean;
	homepage: string | null;
	stargazers_count: number;
	watchers_count: number;
	subscribers_count: number;
	forks_count: number;
	open_issues_count: number;
	language: string | null;
	topics: string[];
	license: {
		key: string;
		name: string;
		spdx_id: string;
	} | null;
	default_branch: string;
	archived: boolean;
	created_at: string;
	updated_at: string;
	pushed_at: string;
}

export function createGitHubRepositoryFixture(
	overrides: Partial<GitHubRepositoryFixture> = {},
): GitHubRepositoryFixture {
	return {
		id: 1296269,
		node_id: "MDEwOlJlcG9zaXRvcnkxMjk2MjY5",
		name: "hello-world",
		full_name: "octocat/hello-world",
		private: false,
		owner: {
			login: "octocat",
			id: 583231,
			avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
			html_url: "https://github.com/octocat",
		},
		html_url: "https://github.com/octocat/hello-world",
		description: "My first repository on GitHub!",
		fork: false,
		homepage: "https://octocat.github.io/hello-world",
		stargazers_count: 1200,
		watchers_count: 1200,
		subscribers_count: 85,
		forks_count: 340,
		open_issues_count: 12,
		language: "TypeScript",
		topics: ["dashboard", "github"],
		license: {
			key: "mit",
			name: "MIT License",
			spdx_id: "MIT",
		},
		default_branch: "main",
		archived: false,
		created_at: "2020-01-15T10:30:00Z",
		updated_at: "2026-12-01T14:20:00Z",
		pushed_at: "2026-12-10T09:45:00Z",
		...overrides,
	};
}

export function createRepositoryOverviewFixture(
	overrides: Partial<RepositoryOverview> = {},
): RepositoryOverview {
	return {
		name: "hello-world",
		fullName: "octocat/hello-world",
		owner: "octocat",
		ownerAvatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
		description: "My first repository on GitHub!",
		url: "https://github.com/octocat/hello-world",
		homepage: "https://octocat.github.io/hello-world",
		language: "TypeScript",
		topics: ["dashboard", "github"],
		license: "MIT License",
		defaultBranch: "main",
		stars: 1200,
		forks: 340,
		watchers: 85,
		openIssues: 12,
		isArchived: false,
		isFork: false,
		createdAt: "2020-01-15T10:30:00Z",
		updatedAt: "2026-12-01T14:20:00Z",
		pushedAt: "2026-12-10T09:45:00Z",
		...overrides,
	};
}

export type GitHubRepositoryLanguagesFixture = Record<string, number>;

export function createGitHubRepositoryLanguagesFixture(
	languages: GitHubRepositoryLanguagesFixture = {
		JavaScript: 20000,
		TypeScript: 75000,
		CSS: 5000,
	},
): GitHubRepositoryLanguagesFixture {
	return { ...languages };
}

export function createRepositoryLanguagesFixture(
	overrides: Partial<RepositoryLanguages> = {},
): RepositoryLanguages {
	return {
		totalBytes: 100000,
		languages: [
			{ name: "TypeScript", bytes: 75000, percentage: 75 },
			{ name: "JavaScript", bytes: 20000, percentage: 20 },
			{ name: "CSS", bytes: 5000, percentage: 5 },
		],
		...overrides,
	};
}

const DAYS_OF_WEEK = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
] as const;

const HOURS_PER_DAY = 24;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export type GitHubPunchCardEntry = [number, number, number];
export type GitHubRepositoryPunchCardFixture = GitHubPunchCardEntry[];

export interface DailyCommitFrequencyFixture {
	day: DayOfWeek;
	hours: number[];
}

export interface RepositoryCommitFrequencyFixture {
	totalCommits: number;
	days: DailyCommitFrequencyFixture[];
}

const DEFAULT_PUNCH_CARD_COUNTS: GitHubPunchCardEntry[] = [
	[0, 9, 2],
	[1, 14, 5],
	[3, 10, 3],
	[5, 17, 4],
	[6, 23, 1],
];

export function createGitHubRepositoryPunchCardFixture(
	entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): GitHubRepositoryPunchCardFixture {
	const counts = new Map<string, number>();

	for (const [day, hour, commits] of entries) {
		counts.set(`${day}:${hour}`, commits);
	}

	const punchCard: GitHubRepositoryPunchCardFixture = [];

	for (let day = 0; day < DAYS_OF_WEEK.length; day += 1) {
		for (let hour = 0; hour < HOURS_PER_DAY; hour += 1) {
			punchCard.push([day, hour, counts.get(`${day}:${hour}`) ?? 0]);
		}
	}

	return punchCard;
}

export function createRepositoryCommitFrequencyFixture(
	entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): RepositoryCommitFrequencyFixture {
	const days: DailyCommitFrequencyFixture[] = DAYS_OF_WEEK.map((day) => ({
		day,
		hours: Array.from({ length: HOURS_PER_DAY }, () => 0),
	}));

	let totalCommits = 0;

	for (const [day, hour, commits] of entries) {
		const dayBucket = days[day];
		if (dayBucket && hour >= 0 && hour < HOURS_PER_DAY) {
			dayBucket.hours[hour] = commits;
			totalCommits += commits;
		}
	}

	return {
		totalCommits,
		days,
	};
}

export interface GitHubNotFoundFixture {
	message: string;
	documentation_url: string;
	status: string;
}

export function createGitHubNotFoundFixture(
	overrides: Partial<GitHubNotFoundFixture> = {},
): GitHubNotFoundFixture {
	return {
		message: "Not Found",
		documentation_url:
			"https://docs.github.com/rest/repos/repos#get-a-repository",
		status: "404",
		...overrides,
	};
}
