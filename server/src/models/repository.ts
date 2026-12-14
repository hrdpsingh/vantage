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
