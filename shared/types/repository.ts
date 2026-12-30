export interface RepositoryOverview {
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  pushedAt: string | null;
}

export interface RepositoryHealth {
  healthPercentage: number;
  hasReadme: boolean;
  hasLicense: boolean;
  hasContributing: boolean;
}

export interface RepositoryLanguage {
  name: string;
  percentage: number;
}

export interface RepositoryContributor {
  username: string;
  avatarUrl: string;
  profileUrl: string;
  contributions: number;
}

export type RepositoryHourlyCommits = number[][];

export interface RepositoryWeeklyCommits {
  weekStart: string;
  commits: number;
}

export interface RepositoryDashboard {
  overview: RepositoryOverview;
  health: RepositoryHealth;
  languages: RepositoryLanguage[];
  contributors: RepositoryContributor[];
  hourlyCommits: RepositoryHourlyCommits;
  weeklyCommits: RepositoryWeeklyCommits[];
}
