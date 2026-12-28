export const githubRepository = {
  full_name: "octocat/hello-world",
  description: "My first repository",
  stargazers_count: 80,
  forks_count: 9,
  open_issues_count: 2,
  language: "TypeScript",
  pushed_at: "2026-01-15T12:00:00Z",
};

export const githubCommunityProfile = {
  health_percentage: 66,
  files: {
    readme: {
      url: "https://api.github.com/repos/octocat/hello-world/contents/README.md",
    },
    license: { key: "mit" },
    contributing: null,
  },
};

export const githubLanguages = {
  TypeScript: 7500,
  CSS: 2000,
  HTML: 500,
};

export const githubContributors = Array.from({ length: 12 }, (_, index) => ({
  login: `contributor-${index + 1}`,
  avatar_url: `https://avatars.githubusercontent.com/u/${index + 1}`,
  html_url: `https://github.com/contributor-${index + 1}`,
  contributions: 120 - index * 10,
}));

// Every UTC weekday and hour as [day, hour, commits], where day 0 is Sunday.
export const githubPunchCard = Array.from({ length: 7 * 24 }, (_, index) => [
  Math.floor(index / 24),
  index % 24,
  index,
]);

// 52 weeks, oldest first, each starting on a Sunday.
export const githubCommitActivity = Array.from({ length: 52 }, (_, index) => ({
  week: Date.UTC(2025, 0, 19 + index * 7) / 1000,
  total: index,
  days: [0, index, 0, 0, 0, 0, 0],
}));
