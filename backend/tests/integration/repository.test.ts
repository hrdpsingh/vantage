import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import type { ErrorResponse } from "../../../shared/types/error";
import type { RepositoryDashboard } from "../../../shared/types/repository";
import { mockGitHub } from "../utilities/github-mock";
import { requestRepository } from "../utilities/request";

beforeEach(() => {
  mockGitHub();
});

afterEach(() => {
  mock.restore();
});

describe("owner and repository", () => {
  describe("valid", () => {
    let dashboard: RepositoryDashboard;

    beforeEach(async () => {
      const response = await requestRepository("octocat", "hello-world");

      expect(response.status).toBe(200);
      dashboard = (await response.json()) as RepositoryDashboard;
    });

    test("high-level overview", () => {
      expect(dashboard.overview).toEqual({
        fullName: "octocat/hello-world",
        description: "My first repository",
        stars: 80,
        forks: 9,
        openIssues: 2,
        language: "TypeScript",
        pushedAt: "2026-01-15T12:00:00Z",
      });
    });

    test("health check", () => {
      expect(dashboard.health).toEqual({
        healthPercentage: 66,
        hasReadme: true,
        hasLicense: true,
        hasContributing: false,
      });
    });

    describe("language percentage breakdown", () => {
      test("top 5 languages", () => {
        const languages = dashboard.languages.filter(
          ({ name }) => name !== "Other",
        );

        expect(languages).toEqual([
          { name: "TypeScript", percentage: 50 },
          { name: "CSS", percentage: 20 },
          { name: "HTML", percentage: 10 },
          { name: "JavaScript", percentage: 9 },
          { name: "Shell", percentage: 5 },
        ]);
      });

      test("remaining grouped into common bucket", () => {
        expect(dashboard.languages.slice(5)).toEqual([
          { name: "Other", percentage: 6 },
        ]);
      });
    });

    test("top 10 contributor details", () => {
      expect(dashboard.contributors).toEqual(
        Array.from({ length: 10 }, (_, index) => ({
          username: `contributor-${index + 1}`,
          avatarUrl: `https://avatars.githubusercontent.com/u/${index + 1}`,
          profileUrl: `https://github.com/contributor-${index + 1}`,
          contributions: 120 - index * 10,
        })),
      );
    });

    test("hour wise commits over repository history", () => {
      expect(dashboard.hourlyCommits).toEqual(
        Array.from({ length: 7 }, (_, day) =>
          Array.from({ length: 24 }, (_, hour) => day * 24 + hour),
        ),
      );
    });

    test("weekly commits over past year", () => {
      expect(dashboard.weeklyCommits).toEqual(
        Array.from({ length: 52 }, (_, index) => ({
          weekStart: new Date(Date.UTC(2025, 0, 19 + index * 7))
            .toISOString()
            .slice(0, 10),
          commits: index,
        })),
      );
    });
  });

  describe("invalid", () => {
    test("not found response", async () => {
      const response = await requestRepository("octocat", "missing");

      expect(response.status).toBe(404);
      expect((await response.json()) as ErrorResponse).toEqual({
        message: expect.any(String) as string,
      });
    });
  });
});
