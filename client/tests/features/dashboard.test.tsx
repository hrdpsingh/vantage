import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import {
  createRepositoryOverview,
  repositoryOverviewFixture,
} from "../fixtures/repositoryOverview";
import { expectElementBefore } from "../helpers/dom";
import { mockRepositoryApi } from "../helpers/msw";
import { openRepositoryDashboard } from "../helpers/navigation";

type HealthCheckLinkExpectation =
  | { href: string; hasLink?: never }
  | { href?: never; hasLink: false }
  | { href?: never; hasLink?: never };

type PresentHealthCheckOptions = HealthCheckLinkExpectation & {
  details?: Array<string | RegExp>;
};

function getHealthCheckItem(healthSection: HTMLElement, label: RegExp): HTMLElement {
  const items = within(healthSection).getAllByRole("listitem");
  const match = items.find((item) => label.test(item.textContent ?? ""));

  expect(match).toBeDefined();

  return match!;
}

function expectPresentHealthCheck(
  healthSection: HTMLElement,
  label: RegExp,
  options: PresentHealthCheckOptions = {},
) {
  const item = getHealthCheckItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bpresent\b/i)).toBeVisible();

  for (const detail of options.details ?? []) {
    expect(queries.getByText(detail)).toBeVisible();
  }

  if (options.hasLink === false) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else if (options.href !== undefined) {
    const link = queries.getByRole("link");
    expect(link).toBeVisible();
    expect(link).toHaveAttribute("href", options.href);
  }
}

function expectMissingHealthCheck(healthSection: HTMLElement, label: RegExp) {
  const item = getHealthCheckItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bmissing\b/i)).toBeVisible();
  expect(queries.queryByRole("link")).not.toBeInTheDocument();
}

describe("Dashboard page", () => {
  describe("repository overview", () => {
    it("displays the repository overview after submitting a valid owner and repository on the home page", async () => {
      const overview = createRepositoryOverview({
        watchers: 7,
        createdAt: "2011-01-26T12:00:00Z",
        updatedAt: "2025-06-15T12:00:00Z",
        pushedAt: "2026-03-10T12:00:00Z",
      });

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();

      const ownerAvatar = overviewQueries.getByRole("img", { name: /octocat/i });
      expect(ownerAvatar).toBeVisible();
      expect(ownerAvatar).toHaveAttribute("src", overview.ownerAvatarUrl);

      expect(overviewQueries.getByText(repositoryOverviewFixture.description)).toBeVisible();

      const repositoryLink = overviewQueries.getByRole("link", { name: /github/i });
      expect(repositoryLink).toBeVisible();
      expect(repositoryLink).toHaveAttribute("href", overview.url);

      expect(overviewQueries.getByText(repositoryOverviewFixture.language)).toBeVisible();
      expect(overviewQueries.getByText(repositoryOverviewFixture.license)).toBeVisible();
      expect(overviewQueries.getByText(overview.defaultBranch)).toBeVisible();
      expect(overviewQueries.getByText("demo")).toBeVisible();

      expect(overviewQueries.getByText(/stars/i)).toBeVisible();
      expect(overviewQueries.getByText("42")).toBeVisible();
      expect(overviewQueries.getByText(/forks/i)).toBeVisible();
      expect(overviewQueries.getByText("10")).toBeVisible();
      expect(overviewQueries.getByText(/watchers/i)).toBeVisible();
      expect(overviewQueries.getByText("7")).toBeVisible();
      expect(overviewQueries.getByText(/open issues/i)).toBeVisible();
      expect(overviewQueries.getByText("2")).toBeVisible();

      expect(overviewQueries.getByText(/created/i)).toBeVisible();
      expect(overviewQueries.getByText(/2011/)).toBeVisible();
      expect(overviewQueries.getByText(/updated/i)).toBeVisible();
      expect(overviewQueries.getByText(/2025/)).toBeVisible();
      expect(overviewQueries.getByText(/pushed/i)).toBeVisible();
      expect(overviewQueries.getByText(/2026/)).toBeVisible();

      expect(overviewQueries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
      expect(overviewQueries.queryByText(/^archived$/i)).not.toBeInTheDocument();
      expect(overviewQueries.queryByText(/^fork$/i)).not.toBeInTheDocument();
    });

    it("displays homepage, archived status, fork status, and all topics when present", async () => {
      const homepage = "https://octocat.github.io/hello-world";
      const overview = createRepositoryOverview({
        homepage,
        topics: ["demo", "dashboard"],
        isArchived: true,
        isFork: true,
      });

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();

      const homepageLink = overviewQueries.getByRole("link", { name: /homepage/i });
      expect(homepageLink).toBeVisible();
      expect(homepageLink).toHaveAttribute("href", homepage);

      expect(overviewQueries.getByText(/^archived$/i)).toBeVisible();
      expect(overviewQueries.getByText(/^fork$/i)).toBeVisible();
      expect(overviewQueries.getByText("demo")).toBeVisible();
      expect(overviewQueries.getByText("dashboard")).toBeVisible();
    });

    it("displays the repository overview cleanly when optional fields are null or empty", async () => {
      const overview = createRepositoryOverview({
        description: null,
        homepage: null,
        language: null,
        license: null,
        topics: [],
      });

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();
      expect(overviewQueries.getByRole("link", { name: /github/i })).toHaveAttribute(
        "href",
        overview.url,
      );
      expect(overviewQueries.getByText(overview.defaultBranch)).toBeVisible();
      expect(overviewQueries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
    });
  });

  describe("repository health", () => {
    it("displays repository health checks below the overview after submitting a valid owner and repository", async () => {
      const licenseUrl = "https://github.com/octocat/hello-world/blob/main/LICENSE";
      const health = createRepositoryHealth({
        healthPercentage: 100,
        updatedAt: "2025-11-15T12:00:00Z",
        files: {
          license: {
            name: "Apache License 2.0",
            spdxId: "Apache-2.0",
            url: licenseUrl,
          },
        },
      });

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

      const overviewHeading = await screen.findByRole("heading", {
        name: repositoryOverviewFixture.fullName,
      });
      const healthSection = await screen.findByRole("region", { name: /health/i });

      expect(overviewHeading).toBeVisible();
      expect(healthSection).toBeVisible();
      expect(within(healthSection).getByRole("heading", { name: /health/i })).toBeVisible();

      expectElementBefore(overviewHeading, healthSection);
      expectElementBefore(screen.getByText(/pushed/i), healthSection);

      expect(within(healthSection).getByText(/100%/)).toBeVisible();
      expect(within(healthSection).getByText(/updated/i)).toBeVisible();
      expect(within(healthSection).getByText(/2025/)).toBeVisible();

      expectPresentHealthCheck(healthSection, /description/i);
      expectPresentHealthCheck(healthSection, /documentation/i, {
        href: repositoryHealthFixture.documentation,
      });
      expectPresentHealthCheck(healthSection, /readme/i, {
        href: repositoryHealthFixture.files.readme,
      });
      expectPresentHealthCheck(healthSection, /contributing/i, {
        href: repositoryHealthFixture.files.contributing,
      });
      expectPresentHealthCheck(healthSection, /issue template/i, {
        href: repositoryHealthFixture.files.issueTemplate,
      });
      expectPresentHealthCheck(healthSection, /pull request template/i, {
        href: repositoryHealthFixture.files.pullRequestTemplate,
      });
      expectPresentHealthCheck(healthSection, /code of conduct/i, {
        href: repositoryHealthFixture.files.codeOfConduct.url,
        details: [repositoryHealthFixture.files.codeOfConduct.name],
      });
      expectPresentHealthCheck(healthSection, /license/i, {
        href: licenseUrl,
        details: [/Apache License 2\.0/, /Apache-2\.0/],
      });
    });

    it("indicates missing health checks and omits links when optional health fields are null", async () => {
      const health = createRepositoryHealth({
        healthPercentage: 25,
        description: null,
        documentation: null,
        updatedAt: null,
        files: {
          contributing: null,
          issueTemplate: null,
          pullRequestTemplate: null,
          codeOfConduct: null,
          license: null,
        },
      });

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

      const healthSection = await screen.findByRole("region", { name: /health/i });

      expect(within(healthSection).getByText(/25%/)).toBeVisible();
      expect(within(healthSection).queryByText(/updated/i)).not.toBeInTheDocument();

      expectPresentHealthCheck(healthSection, /readme/i, {
        href: repositoryHealthFixture.files.readme,
      });

      for (const label of [
        /description/i,
        /documentation/i,
        /contributing/i,
        /issue template/i,
        /pull request template/i,
        /code of conduct/i,
        /license/i,
      ]) {
        expectMissingHealthCheck(healthSection, label);
      }
    });

    it("displays code of conduct and license names without links when their optional details are null", async () => {
      const health = createRepositoryHealth({
        healthPercentage: 75,
        files: {
          codeOfConduct: {
            name: "Other",
            url: null,
          },
          license: {
            name: "Custom License",
            spdxId: null,
            url: null,
          },
        },
      });

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

      const healthSection = await screen.findByRole("region", { name: /health/i });

      expectPresentHealthCheck(healthSection, /code of conduct/i, {
        hasLink: false,
        details: ["Other"],
      });
      expectPresentHealthCheck(healthSection, /license/i, {
        hasLink: false,
        details: ["Custom License"],
      });
    });
  });
});
