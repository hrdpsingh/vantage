import { describe, expect, test } from "bun:test";
import { request } from "../utilities/request";

describe("owner and repository", () => {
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
