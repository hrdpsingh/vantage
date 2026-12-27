import {
  afterEach,
  beforeEach,
  describe,
  expect,
  spyOn,
  test,
  type Mock,
} from "bun:test";

const originalFetch = globalThis.fetch;

const githubResponses: Record<string, object> = {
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

function mockGitHub(input: string | URL | Request): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : input);
  const body =
    url.origin === "https://api.github.com"
      ? githubResponses[url.pathname]
      : undefined;

  return Promise.resolve(
    body
      ? Response.json(body)
      : Response.json({ message: "Not Found" }, { status: 404 }),
  );
}

async function request(path: string) {
  const { default: app } = await import("../../source/app");
  const server = Bun.serve({ ...app, port: 0 });

  try {
    const response = await originalFetch(new URL(path, server.url));
    return { status: response.status, body: await response.json() };
  } finally {
    await server.stop(true);
  }
}

describe("owner and repository", () => {
  let fetchSpy: Mock<typeof fetch>;

  beforeEach(() => {
    fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(mockGitHub, { preconnect: originalFetch.preconnect }),
    );
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  describe("valid", () => {
    test("high-level overview", async () => {
      const { status, body } = await request("/api/octocat/hello-world");

      expect(status).toBe(200);
      expect(body).toEqual({
        owner: "octocat",
        repository: "hello-world",
        description: "My first repository",
        stars: 80,
        forks: 9,
        openIssues: 2,
      });
    });

    test("health check", async () => {
      const { status, body } = await request("/api/octocat/hello-world/health");

      expect(status).toBe(200);
      expect(body).toEqual({
        healthPercentage: 75,
        hasReadme: true,
        hasLicense: false,
      });
    });
  });

  describe("invalid", () => {
    test("not found response", async () => {
      const { status, body } = await request("/api/octocat/missing");

      expect(status).toBe(404);
      expect(body).toEqual({ error: "Repository not found" });
    });
  });
});
