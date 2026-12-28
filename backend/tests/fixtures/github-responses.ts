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
