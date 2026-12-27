export type RepositoryOverview = {
  owner: string;
  repository: string;
  description: string | null;
  stars: number;
  forks: number;
  openIssues: number;
};

export type RepositoryHealth = {
  healthPercentage: number;
  hasReadme: boolean;
  hasLicense: boolean;
};

export type ErrorResponse = {
  error: string;
};
