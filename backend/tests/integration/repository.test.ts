import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { REPOSITORY_ROUTES } from "../../../shared/routes/repository";
import type { ErrorResponse } from "../../../shared/types/error";
import type {
  RepositoryHealth,
  RepositoryOverview,
} from "../../../shared/types/repository";
import { mockGitHub } from "../utilities/github-mock";
import { requestRoute } from "../utilities/request";

beforeEach(() => {
  mockGitHub();
});

afterEach(() => {
  mock.restore();
});

describe("owner and repository", () => {
  describe("valid", () => {
    test("high-level overview", async () => {
      const response = await requestRoute(
        REPOSITORY_ROUTES.overview,
        "octocat",
        "hello-world",
      );

      expect(response.status).toBe(200);
      expect((await response.json()) as RepositoryOverview).toEqual({
        fullName: "octocat/hello-world",
        description: "My first repository",
        stars: 80,
        forks: 9,
        openIssues: 2,
        language: "TypeScript",
        pushedAt: "2026-01-15T12:00:00Z",
      });
    });

    test("health check", async () => {
      const response = await requestRoute(
        REPOSITORY_ROUTES.health,
        "octocat",
        "hello-world",
      );

      expect(response.status).toBe(200);
      expect((await response.json()) as RepositoryHealth).toEqual({
        healthPercentage: 66,
        hasReadme: true,
        hasLicense: true,
        hasContributing: false,
      });
    });
  });

  describe("invalid", () => {
    test("not found response", async () => {
      for (const route of Object.values(REPOSITORY_ROUTES)) {
        const response = await requestRoute(route, "octocat", "missing");

        expect(response.status).toBe(404);
        expect((await response.json()) as ErrorResponse).toEqual({
          message: expect.any(String) as string,
        });
      }
    });
  });
});
