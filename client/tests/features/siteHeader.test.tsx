import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { server } from "../helpers/msw";
import { renderApp } from "../helpers/renderApp";

function getSiteHeader() {
  const topLevelBanners = screen
    .queryAllByRole("banner")
    .filter((banner) => banner.closest("main, section, article, aside, nav") === null);

  expect(topLevelBanners).toHaveLength(1);

  return topLevelBanners[0]!;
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
  expect(header.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

  return { header, homeLink };
}

describe("Site header", () => {
  it("displays the site header with a link to home above the home page content", () => {
    renderApp(["/"]);

    const ownerInput = screen.getByRole("textbox", { name: /owner/i });

    expectSiteHeaderAbove(ownerInput);
  });

  it("displays the site header above the dashboard content and navigates home when clicked", async () => {
    const user = userEvent.setup();

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(repositoryOverviewFixture);
      }),
      http.get("*/octocat/hello-world/health", () => {
        return HttpResponse.json(repositoryHealthFixture);
      }),
    );

    const { getPathname } = renderApp(["/"]);

    await user.type(screen.getByRole("textbox", { name: /owner/i }), "octocat");
    await user.type(screen.getByRole("textbox", { name: /repository/i }), "hello-world");
    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => {
      expect(getPathname()).toBe("/dashboard/octocat/hello-world");
    });

    const dashboardHeading = await screen.findByRole("heading", {
      name: repositoryOverviewFixture.fullName,
    });

    const { homeLink } = expectSiteHeaderAbove(dashboardHeading);

    await user.click(homeLink);

    await waitFor(() => {
      expect(getPathname()).toBe("/");
    });
    expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
  });

  it("displays the site header with a link to home on an unmatched route", async () => {
    const user = userEvent.setup();
    const { getPathname } = renderApp(["/unknown-page"]);

    const { homeLink } = expectSiteHeader();

    await user.click(homeLink);

    await waitFor(() => {
      expect(getPathname()).toBe("/");
    });
    expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
  });
});
