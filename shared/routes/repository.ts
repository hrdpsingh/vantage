export const REPOSITORY_ROUTES = {
  overview: "/:owner/:repository",
  health: "/:owner/:repository/health",
  languages: "/:owner/:repository/languages",
  contributors: "/:owner/:repository/contributors",
  hourlyCommits: "/:owner/:repository/commits/hourly",
  weeklyCommits: "/:owner/:repository/commits/weekly",
} as const;
