import {
	DAYS_OF_WEEK,
	type DailyCommitFrequency,
	HOURS_PER_DAY,
	type RepositoryCommitActivity,
	type RepositoryCommitFrequency,
	type RepositoryHealth,
	type RepositoryHealthFiles,
	type RepositoryLanguages,
	type RepositoryOverview,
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

export type GitHubPunchCardEntry = [number, number, number];
export type GitHubRepositoryPunchCardFixture = GitHubPunchCardEntry[];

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
): RepositoryCommitFrequency {
	const days: DailyCommitFrequency[] = DAYS_OF_WEEK.map((day) => ({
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

export interface GitHubCommitActivityEntryFixture {
	days: number[];
	total: number;
	week: number;
}

export type GitHubRepositoryCommitActivityFixture =
	GitHubCommitActivityEntryFixture[];

const MILLISECONDS_PER_SECOND = 1000;
const WEEKS_PER_YEAR = 52;
const SECONDS_PER_WEEK = 7 * 24 * 60 * 60;
const FIRST_COMMIT_ACTIVITY_WEEK =
	Date.UTC(2025, 11, 21) / MILLISECONDS_PER_SECOND;

const DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX: Record<number, number[]> = {
	0: [1, 0, 2, 0, 0, 0, 0],
	12: [0, 3, 1, 2, 1, 0, 0],
	25: [0, 0, 4, 2, 3, 1, 0],
	51: [2, 1, 0, 3, 2, 1, 0],
};

function createDefaultCommitActivityEntries(): GitHubRepositoryCommitActivityFixture {
	return Array.from({ length: WEEKS_PER_YEAR }, (_, index) => {
		const days = DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX[index] ?? [
			0, 0, 0, 0, 0, 0, 0,
		];
		const total = days.reduce((sum, count) => sum + count, 0);

		return {
			days: [...days],
			total,
			week: FIRST_COMMIT_ACTIVITY_WEEK + index * SECONDS_PER_WEEK,
		};
	});
}

export function createGitHubRepositoryCommitActivityFixture(
	entries: GitHubRepositoryCommitActivityFixture = createDefaultCommitActivityEntries(),
): GitHubRepositoryCommitActivityFixture {
	return entries.map((entry) => ({
		...entry,
		days: [...entry.days],
	}));
}

export function createRepositoryCommitActivityFixture(
	entries: GitHubRepositoryCommitActivityFixture = createDefaultCommitActivityEntries(),
): RepositoryCommitActivity {
	const weeks = entries.map((entry) => ({
		week: new Date(entry.week * MILLISECONDS_PER_SECOND).toISOString(),
		commits: entry.total,
	}));
	const totalCommits = weeks.reduce((sum, entry) => sum + entry.commits, 0);

	return {
		totalCommits,
		weeks,
	};
}

export interface GitHubCommunityHealthFileFixture {
	url: string;
	html_url: string;
}

export interface GitHubCodeOfConductFixture {
	key: string;
	name: string;
	url: string;
	html_url: string | null;
}

export interface GitHubCommunityLicenseFixture {
	key: string;
	name: string;
	spdx_id: string | null;
	url: string | null;
	node_id: string;
	html_url?: string;
}

export interface GitHubRepositoryCommunityProfileFilesFixture {
	code_of_conduct: GitHubCodeOfConductFixture | null;
	code_of_conduct_file: GitHubCommunityHealthFileFixture | null;
	license: GitHubCommunityLicenseFixture | null;
	contributing: GitHubCommunityHealthFileFixture | null;
	readme: GitHubCommunityHealthFileFixture | null;
	issue_template: GitHubCommunityHealthFileFixture | null;
	pull_request_template: GitHubCommunityHealthFileFixture | null;
}

export interface GitHubRepositoryCommunityProfileFixture {
	health_percentage: number;
	description: string | null;
	documentation: string | null;
	files: GitHubRepositoryCommunityProfileFilesFixture;
	updated_at: string | null;
	content_reports_enabled?: boolean;
}

export interface GitHubRepositoryCommunityProfileOverrides
	extends Omit<Partial<GitHubRepositoryCommunityProfileFixture>, "files"> {
	files?: Partial<GitHubRepositoryCommunityProfileFilesFixture>;
}

const DEFAULT_REPO_API_URL = "https://api.github.com/repos/octocat/hello-world";
const DEFAULT_REPO_BLOB_URL =
	"https://github.com/octocat/hello-world/blob/main";

function createCommunityHealthFileFixture(
	path: string,
): GitHubCommunityHealthFileFixture {
	return {
		url: `${DEFAULT_REPO_API_URL}/contents/${path}`,
		html_url: `${DEFAULT_REPO_BLOB_URL}/${path}`,
	};
}

export function createGitHubRepositoryCommunityProfileFixture(
	overrides: GitHubRepositoryCommunityProfileOverrides = {},
): GitHubRepositoryCommunityProfileFixture {
	const { files, ...rest } = overrides;

	return {
		health_percentage: 100,
		description: "My first repository on GitHub!",
		documentation: "https://octocat.github.io/hello-world",
		files: {
			code_of_conduct: {
				key: "contributor_covenant",
				name: "Contributor Covenant",
				url: `${DEFAULT_REPO_API_URL}/community/code_of_conduct`,
				html_url: `${DEFAULT_REPO_BLOB_URL}/CODE_OF_CONDUCT.md`,
			},
			code_of_conduct_file:
				createCommunityHealthFileFixture("CODE_OF_CONDUCT.md"),
			license: {
				key: "mit",
				name: "MIT License",
				spdx_id: "MIT",
				url: "https://api.github.com/licenses/mit",
				node_id: "MDc6TGljZW5zZW1pdA==",
				html_url: `${DEFAULT_REPO_BLOB_URL}/LICENSE`,
			},
			contributing: createCommunityHealthFileFixture("CONTRIBUTING.md"),
			readme: createCommunityHealthFileFixture("README.md"),
			issue_template: createCommunityHealthFileFixture(
				".github/ISSUE_TEMPLATE.md",
			),
			pull_request_template: createCommunityHealthFileFixture(
				".github/PULL_REQUEST_TEMPLATE.md",
			),
			...files,
		},
		updated_at: "2026-12-01T14:20:00Z",
		...rest,
	};
}

export interface RepositoryHealthOverrides
	extends Omit<Partial<RepositoryHealth>, "files"> {
	files?: Partial<RepositoryHealthFiles>;
}

export function createRepositoryHealthFixture(
	overrides: RepositoryHealthOverrides = {},
): RepositoryHealth {
	const { files, ...rest } = overrides;

	return {
		healthPercentage: 100,
		description: "My first repository on GitHub!",
		documentation: "https://octocat.github.io/hello-world",
		updatedAt: "2026-12-01T14:20:00Z",
		files: {
			readme: `${DEFAULT_REPO_BLOB_URL}/README.md`,
			contributing: `${DEFAULT_REPO_BLOB_URL}/CONTRIBUTING.md`,
			issueTemplate: `${DEFAULT_REPO_BLOB_URL}/.github/ISSUE_TEMPLATE.md`,
			pullRequestTemplate: `${DEFAULT_REPO_BLOB_URL}/.github/PULL_REQUEST_TEMPLATE.md`,
			codeOfConduct: {
				name: "Contributor Covenant",
				url: `${DEFAULT_REPO_BLOB_URL}/CODE_OF_CONDUCT.md`,
			},
			license: {
				name: "MIT License",
				spdxId: "MIT",
				url: `${DEFAULT_REPO_BLOB_URL}/LICENSE`,
			},
			...files,
		},
		...rest,
	};
}

export interface GitHubContributorFixture {
	login?: string;
	id?: number;
	node_id?: string;
	avatar_url?: string;
	gravatar_id?: string | null;
	url?: string;
	html_url?: string;
	type: string;
	site_admin?: boolean;
	contributions: number;
}

export type GitHubRepositoryContributorsFixture = GitHubContributorFixture[];

export interface RepositoryContributorFixture {
	username: string;
	avatarUrl: string | null;
	url: string | null;
	type: string;
	contributions: number;
}

export interface RepositoryContributorsFixture {
	contributors: RepositoryContributorFixture[];
}

export function createGitHubContributorFixture(
	overrides: Partial<GitHubContributorFixture> = {},
): GitHubContributorFixture {
	const login = overrides.login ?? "octocat";
	const id = overrides.id ?? 583231;

	return {
		login,
		id,
		node_id: `MDQ6VXNlcj${id}`,
		avatar_url: `https://avatars.githubusercontent.com/u/${id}?v=4`,
		gravatar_id: "",
		url: `https://api.github.com/users/${login}`,
		html_url: `https://github.com/${login}`,
		type: "User",
		site_admin: false,
		contributions: 120,
		...overrides,
	};
}

const DEFAULT_GITHUB_CONTRIBUTORS: GitHubRepositoryContributorsFixture = [
	createGitHubContributorFixture({
		login: "octocat",
		id: 583231,
		type: "User",
		contributions: 120,
	}),
	createGitHubContributorFixture({
		login: "hubot",
		id: 480938,
		type: "Bot",
		contributions: 45,
	}),
	createGitHubContributorFixture({
		login: "monalisa",
		id: 90210,
		type: "User",
		contributions: 18,
	}),
];

export function createGitHubRepositoryContributorsFixture(
	contributors: GitHubRepositoryContributorsFixture = DEFAULT_GITHUB_CONTRIBUTORS,
): GitHubRepositoryContributorsFixture {
	return contributors.map((contributor) => ({ ...contributor }));
}

export function createRepositoryContributorsFixture(
	contributors: RepositoryContributorFixture[] = [
		{
			username: "octocat",
			avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
			url: "https://github.com/octocat",
			type: "User",
			contributions: 120,
		},
		{
			username: "hubot",
			avatarUrl: "https://avatars.githubusercontent.com/u/480938?v=4",
			url: "https://github.com/hubot",
			type: "Bot",
			contributions: 45,
		},
		{
			username: "monalisa",
			avatarUrl: "https://avatars.githubusercontent.com/u/90210?v=4",
			url: "https://github.com/monalisa",
			type: "User",
			contributions: 18,
		},
	],
): RepositoryContributorsFixture {
	return {
		contributors: contributors.map((contributor) => ({ ...contributor })),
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
