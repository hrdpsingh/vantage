export const githubResponses: Record<string, object> = {
  "/repos/octocat/hello-world": {
    name: "hello-world",
    owner: { login: "octocat" },
    description: "My first repository",
    stargazers_count: 80,
    forks_count: 9,
    open_issues_count: 2,
  },
  "/repos/octocat/hello-world/community/profile": {
    health_percentage: 75,
    files: { readme: { url: "readme" }, license: null },
  },
};
