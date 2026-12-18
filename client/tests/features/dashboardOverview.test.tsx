import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createRepositoryOverview,
  repositoryOverviewFixture,
} from "../fixtures/repositoryOverview";
import { findDashboardSection, openDashboard } from "../helpers/dashboard";
import { expectVisibleLink } from "../helpers/dom";

describe("Dashboard page - repository overview", () => {
  it("displays the repository overview after submitting a valid owner and repository on the home page", async () => {
    const overview = createRepositoryOverview({
      watchers: 7,
      createdAt: "2011-01-26T12:00:00Z",
      updatedAt: "2025-06-15T12:00:00Z",
      pushedAt: "2026-03-10T12:00:00Z",
    });

    await openDashboard({ overview });

    const overviewSection = await findDashboardSection(/overview/i);
    const overviewQueries = within(overviewSection);

    expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();

    const ownerAvatar = overviewQueries.getByRole("img", { name: /octocat/i });
    expect(ownerAvatar).toBeVisible();
    expect(ownerAvatar).toHaveAttribute("src", overview.ownerAvatarUrl);

    expectVisibleLink(overviewQueries.getByRole("link", { name: /github/i }), overview.url);

    const visibleTexts: Array<string | RegExp> = [
      repositoryOverviewFixture.description,
      repositoryOverviewFixture.language,
      repositoryOverviewFixture.license,
      overview.defaultBranch,
      "demo",
      /stars/i,
      "42",
      /forks/i,
      "10",
      /watchers/i,
      "7",
      /open issues/i,
      "2",
      /created/i,
      /2011/,
      /updated/i,
      /2025/,
      /pushed/i,
      /2026/,
    ];

    for (const text of visibleTexts) {
      expect(overviewQueries.getByText(text)).toBeVisible();
    }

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

    await openDashboard({ overview });

    const overviewSection = await findDashboardSection(/overview/i);
    const overviewQueries = within(overviewSection);

    expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();
    expectVisibleLink(overviewQueries.getByRole("link", { name: /homepage/i }), homepage);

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

    await openDashboard({ overview });

    const overviewSection = await findDashboardSection(/overview/i);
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
