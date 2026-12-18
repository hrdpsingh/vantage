import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createRepositoryContributors,
  type RepositoryContributor,
  repositoryContributorsFixture,
} from "../fixtures/repositoryContributors";
import { findDashboardSection, findTitledSection, openDashboard } from "../helpers/dashboard";
import {
  expectDisjointElements,
  expectElementsInOrder,
  expectVisibleLink,
  expectVisibleText,
  findListItem,
} from "../helpers/dom";

function expectContributorDetails(
  contributorsSection: HTMLElement,
  contributor: RepositoryContributor,
): HTMLElement {
  const item = findListItem(contributorsSection, contributor.username);
  const queries = within(item);

  expect(queries.getByText(new RegExp(contributor.username))).toBeVisible();
  expect(queries.getByText(new RegExp(`\\b${contributor.type}\\b`, "i"))).toBeVisible();
  expect(queries.getByText(new RegExp(`\\b${contributor.contributions}\\b`))).toBeVisible();

  if (contributor.avatarUrl === null) {
    expect(queries.queryByRole("img")).not.toBeInTheDocument();
  } else {
    const avatar = queries.getByRole("img", { name: new RegExp(contributor.username, "i") });
    expect(avatar).toBeVisible();
    expect(avatar).toHaveAttribute("src", contributor.avatarUrl);
  }

  if (contributor.url === null) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else {
    const profileLinks = queries.getAllByRole("link");
    expect(profileLinks.length).toBeGreaterThan(0);

    for (const link of profileLinks) {
      expectVisibleLink(link, contributor.url);
    }
  }

  return item;
}

describe("Dashboard page - repository contributors", () => {
  it("displays repository contributors on the right of the health check section after submitting a valid owner and repository", async () => {
    const contributors = repositoryContributorsFixture;

    await openDashboard({ contributors });

    const overviewSection = await findDashboardSection(/overview/i);
    const healthSection = await findDashboardSection(/health/i);
    const contributorsSection = await findTitledSection(/contributors/i);

    expect(overviewSection).toBeVisible();
    expect(healthSection).toBeVisible();

    expectDisjointElements(contributorsSection, [overviewSection, healthSection]);
    expectElementsInOrder([overviewSection, healthSection, contributorsSection]);

    expectVisibleText(contributorsSection, /contribution/i);
    expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(
      contributors.contributors.length,
    );

    const contributorItems = contributors.contributors.map((contributor) =>
      expectContributorDetails(contributorsSection, contributor),
    );

    expectElementsInOrder(contributorItems);
  });

  it("displays contributor details without an avatar image or profile link when optional fields are null", async () => {
    const contributors = createRepositoryContributors({
      contributors: [
        {
          username: "external-author",
          avatarUrl: null,
          url: null,
          type: "Anonymous",
          contributions: 1,
        },
        {
          username: "grace-hopper",
          avatarUrl: null,
          url: "https://github.com/grace-hopper",
          type: "User",
          contributions: 5,
        },
        {
          username: "ada-lovelace",
          avatarUrl: "https://avatars.githubusercontent.com/u/999?v=4",
          url: null,
          type: "User",
          contributions: 3,
        },
      ],
    });

    await openDashboard({ contributors });

    const contributorsSection = await findDashboardSection(/contributors/i);

    expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(3);

    for (const contributor of contributors.contributors) {
      expectContributorDetails(contributorsSection, contributor);
    }
  });

  it("displays an empty state when the repository has no contributors", async () => {
    await openDashboard({
      contributors: createRepositoryContributors({ contributors: [] }),
    });

    const contributorsSection = await findTitledSection(/contributors/i);

    expect(within(contributorsSection).queryAllByRole("listitem")).toHaveLength(0);
    expect(within(contributorsSection).getByText(/no contributors?/i)).toBeVisible();
  });
});
