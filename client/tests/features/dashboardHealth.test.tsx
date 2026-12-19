import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { findDashboardSection, findTitledSection, openDashboard } from "../helpers/dashboard";
import { expectElementBefore, expectVisibleLink, findListItem } from "../helpers/dom";
import scenarios from "../scenarios.json" with { type: "json" };

interface PresentHealthCheckOptions {
  href?: string | null;
  details?: Array<string | RegExp>;
}

function expectPresentHealthCheck(
  healthSection: HTMLElement,
  label: RegExp,
  { href, details = [] }: PresentHealthCheckOptions = {},
) {
  const queries = within(findListItem(healthSection, label));

  expect(queries.getByText(/\bpresent\b/i)).toBeVisible();

  for (const detail of details) {
    expect(queries.getByText(detail)).toBeVisible();
  }

  if (href === null) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else if (href !== undefined) {
    expectVisibleLink(queries.getByRole("link"), href);
  }
}

function expectMissingHealthCheck(healthSection: HTMLElement, label: RegExp) {
  const queries = within(findListItem(healthSection, label));

  expect(queries.getByText(/\bmissing\b/i)).toBeVisible();
  expect(queries.queryByRole("link")).not.toBeInTheDocument();
}

describe(scenarios["5"], () => {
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

    await openDashboard({ health });

    const overviewHeading = await screen.findByRole("heading", {
      name: repositoryOverviewFixture.fullName,
    });
    const healthSection = await findTitledSection(/health/i);

    expect(overviewHeading).toBeVisible();
    expectElementBefore(overviewHeading, healthSection);
    expectElementBefore(screen.getByText(/pushed/i), healthSection);

    expect(within(healthSection).getByText(/100%/)).toBeVisible();
    expect(within(healthSection).getByText(/updated/i)).toBeVisible();
    expect(within(healthSection).getByText(/2025/)).toBeVisible();

    const { files } = repositoryHealthFixture;
    const expectedChecks: Array<[RegExp, PresentHealthCheckOptions?]> = [
      [/description/i],
      [/documentation/i, { href: repositoryHealthFixture.documentation }],
      [/readme/i, { href: files.readme }],
      [/contributing/i, { href: files.contributing }],
      [/issue template/i, { href: files.issueTemplate }],
      [/pull request template/i, { href: files.pullRequestTemplate }],
      [/code of conduct/i, { href: files.codeOfConduct.url, details: [files.codeOfConduct.name] }],
      [/license/i, { href: licenseUrl, details: [/Apache License 2\.0/, /Apache-2\.0/] }],
    ];

    for (const [label, options] of expectedChecks) {
      expectPresentHealthCheck(healthSection, label, options);
    }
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

    await openDashboard({ health });

    const healthSection = await findDashboardSection(/health/i);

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

    await openDashboard({ health });

    const healthSection = await findDashboardSection(/health/i);

    expectPresentHealthCheck(healthSection, /code of conduct/i, {
      href: null,
      details: ["Other"],
    });
    expectPresentHealthCheck(healthSection, /license/i, {
      href: null,
      details: ["Custom License"],
    });
  });
});
