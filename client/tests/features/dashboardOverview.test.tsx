import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRepositoryOverview, type RepositoryOverview } from "../fixtures/repositoryOverview";
import { findDashboardSection, openDashboard } from "../helpers/dashboard";
import { expectVisibleImage, expectVisibleLink } from "../helpers/dom";
import scenarios from "../scenarios.json" with { type: "json" };

async function openOverviewSection(overrides?: Partial<RepositoryOverview>) {
  const overview = createRepositoryOverview(overrides);
  await openDashboard({ overview });

  const section = await findDashboardSection(/overview/i);
  const queries = within(section);

  expect(queries.getByRole("heading", { name: overview.fullName })).toBeVisible();

  return { overview, queries };
}

describe(scenarios["4"], () => {
  it("displays the repository overview after submitting a valid owner and repository on the home page", async () => {
    const { overview, queries } = await openOverviewSection({
      watchers: 7,
      createdAt: "2011-01-26T12:00:00Z",
      updatedAt: "2025-06-15T12:00:00Z",
      pushedAt: "2026-03-10T12:00:00Z",
    });

    expectVisibleImage(queries.getByRole("img", { name: /octocat/i }), overview.ownerAvatarUrl);
    expectVisibleLink(queries.getByRole("link", { name: /github/i }), overview.url);

    const visibleTexts: Array<string | RegExp> = [
      overview.description!,
      overview.language!,
      overview.license!,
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
      expect(queries.getByText(text)).toBeVisible();
    }

    expect(queries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
    expect(queries.queryByText(/^archived$/i)).not.toBeInTheDocument();
    expect(queries.queryByText(/^fork$/i)).not.toBeInTheDocument();
  });

  it("displays homepage, archived status, fork status, and all topics when present", async () => {
    const homepage = "https://octocat.github.io/hello-world";
    const { queries } = await openOverviewSection({
      homepage,
      topics: ["demo", "dashboard"],
      isArchived: true,
      isFork: true,
    });

    expectVisibleLink(queries.getByRole("link", { name: /homepage/i }), homepage);

    for (const text of [/^archived$/i, /^fork$/i, "demo", "dashboard"]) {
      expect(queries.getByText(text)).toBeVisible();
    }
  });

  it("displays the repository overview cleanly when optional fields are null or empty", async () => {
    const { overview, queries } = await openOverviewSection({
      description: null,
      homepage: null,
      language: null,
      license: null,
      topics: [],
    });

    expectVisibleLink(queries.getByRole("link", { name: /github/i }), overview.url);
    expect(queries.getByText(overview.defaultBranch)).toBeVisible();
    expect(queries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
  });
});
