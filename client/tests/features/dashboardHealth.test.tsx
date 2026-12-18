import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { findDashboardSection, findTitledSection, openDashboard } from "../helpers/dashboard";
import { expectElementBefore, expectVisibleLink, findListItem } from "../helpers/dom";

type HealthCheckLinkExpectation =
  | { href: string; hasLink?: never }
  | { href?: never; hasLink: false }
  | { href?: never; hasLink?: never };

type PresentHealthCheckOptions = HealthCheckLinkExpectation & {
  details?: Array<string | RegExp>;
};

function expectPresentHealthCheck(
  healthSection: HTMLElement,
  label: RegExp,
  options: PresentHealthCheckOptions = {},
) {
  const item = findListItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bpresent\b/i)).toBeVisible();

  for (const detail of options.details ?? []) {
    expect(queries.getByText(detail)).toBeVisible();
  }

  if (options.hasLink === false) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else if (options.href !== undefined) {
    expectVisibleLink(queries.getByRole("link"), options.href);
  }
}

function expectMissingHealthCheck(healthSection: HTMLElement, label: RegExp) {
  const item = findListItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bmissing\b/i)).toBeVisible();
  expect(queries.queryByRole("link")).not.toBeInTheDocument();
}

describe("Dashboard page - repository health", () => {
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
      hasLink: false,
      details: ["Other"],
    });
    expectPresentHealthCheck(healthSection, /license/i, {
      hasLink: false,
      details: ["Custom License"],
    });
  });
});
