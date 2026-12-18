import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { expectElementBefore } from "../helpers/dom";
import { mockRepositoryApi } from "../helpers/msw";
import { openRepositoryDashboard } from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";

function getSiteHeader() {
  const topLevelBanners = screen
    .queryAllByRole("banner")
    .filter((banner) => banner.closest("main, section, article, aside, nav") === null);

  expect(topLevelBanners).toHaveLength(1);

  return topLevelBanners[0]!;
}

function expectThemeToggleButton(header: HTMLElement) {
  const themeToggleButton = within(header).getByRole("button", { name: /toggle theme/i });
  expect(themeToggleButton).toBeVisible();

  return themeToggleButton;
}

function expectSiteHeader() {
  const header = getSiteHeader();
  expect(header).toBeVisible();

  const homeLink = within(header).getByRole("link", { name: /vantage/i });
  expect(homeLink).toBeVisible();
  expect(homeLink).toHaveAttribute("href", "/");

  return { header, homeLink };
}

function expectSiteHeaderAbove(content: HTMLElement) {
  const { header, homeLink } = expectSiteHeader();

  expect(header).not.toContainElement(content);
  expectElementBefore(header, content);

  return { header, homeLink };
}

async function expectNavigationHome(
  user: UserEvent,
  homeLink: HTMLElement,
  getPathname: () => string,
) {
  await user.click(homeLink);

  await waitFor(() => {
    expect(getPathname()).toBe("/");
  });
  expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
}

describe("Site header", () => {
  it("displays the site header with a link to home above the home page content", () => {
    renderApp(["/"]);

    const ownerInput = screen.getByRole("textbox", { name: /owner/i });

    expectSiteHeaderAbove(ownerInput);
  });

  it("displays the site header above the dashboard content and navigates home when clicked", async () => {
    mockRepositoryApi();

    const { getPathname, user } = await openRepositoryDashboard();

    const dashboardHeading = await screen.findByRole("heading", {
      name: repositoryOverviewFixture.fullName,
    });

    const { homeLink } = expectSiteHeaderAbove(dashboardHeading);

    await expectNavigationHome(user, homeLink, getPathname);
  });

  it("displays the site header with a link to home on an unmatched route", async () => {
    const { getPathname, user } = renderApp(["/unknown-page"]);

    const { homeLink } = expectSiteHeader();

    await expectNavigationHome(user, homeLink, getPathname);
  });

  it("displays a button to toggle theme in the site header on the home page", () => {
    renderApp(["/"]);

    expectThemeToggleButton(getSiteHeader());
  });

  it("displays a button to toggle theme in the site header on the dashboard page", async () => {
    mockRepositoryApi();

    await openRepositoryDashboard();

    await screen.findByRole("heading", {
      name: repositoryOverviewFixture.fullName,
    });

    expectThemeToggleButton(getSiteHeader());
  });

  it("displays a button to toggle theme in the site header on an unmatched route", () => {
    renderApp(["/unknown-page"]);

    expectThemeToggleButton(getSiteHeader());
  });
});
