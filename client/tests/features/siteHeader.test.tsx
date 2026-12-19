import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { openDashboard } from "../helpers/dashboard";
import { expectElementBefore } from "../helpers/dom";
import { renderApp } from "../helpers/renderApp";
import { expectNavigationHome, expectSiteHeader } from "../helpers/siteHeader";
import scenarios from "../scenarios.json" with { type: "json" };

function expectSiteHeaderAbove(content: HTMLElement) {
  const { header, homeLink } = expectSiteHeader();

  expect(header).not.toContainElement(content);
  expectElementBefore(header, content);

  return { header, homeLink };
}

describe(scenarios["2"], () => {
  it("displays the site header with a link to home above the home page content", () => {
    renderApp();

    expectSiteHeaderAbove(screen.getByRole("textbox", { name: /owner/i }));
  });

  it("displays the site header above the dashboard content and navigates home when clicked", async () => {
    const { getPathname, user } = await openDashboard();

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
});
