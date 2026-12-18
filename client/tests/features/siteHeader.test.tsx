import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { expectElementBefore } from "../helpers/dom";
import { createMatchMedia } from "../helpers/matchMedia";
import { mockRepositoryApi } from "../helpers/msw";
import {
  getDashboardPath,
  openRepositoryDashboard,
  submitRepositoryForm,
  waitForPathname,
} from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";

type Theme = "light" | "dark";
type PreferredColorScheme = Theme | "no-preference";

function mockPreferredColorScheme(scheme: PreferredColorScheme) {
  vi.stubGlobal(
    "matchMedia",
    createMatchMedia(
      (query) =>
        (scheme === "dark" && /\(prefers-color-scheme:\s*dark\)/i.test(query)) ||
        (scheme === "light" && /\(prefers-color-scheme:\s*light\)/i.test(query)),
    ),
  );
}

function expectActiveTheme(theme: Theme) {
  expect(document.documentElement).toHaveAttribute("data-theme", theme);
}

function simulateReload(unmount: () => void, { clearStorage = false } = {}) {
  unmount();

  if (clearStorage) {
    window.localStorage.clear();
  }

  document.documentElement.removeAttribute("data-theme");

  return renderApp();
}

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

  await waitForPathname(getPathname, "/");
  expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
}

describe("Site header", () => {
  it("displays the site header with a link to home above the home page content", () => {
    renderApp();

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
    renderApp();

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

  it.each<{
    label: string;
    scheme: PreferredColorScheme;
    initialTheme: Theme;
    toggledTheme: Theme;
  }>([
    {
      label:
        "defaults to the light theme when no color scheme preference is set and toggles between light and dark",
      scheme: "no-preference",
      initialTheme: "light",
      toggledTheme: "dark",
    },
    {
      label:
        "uses the dark theme when the system prefers dark color scheme and toggles between dark and light",
      scheme: "dark",
      initialTheme: "dark",
      toggledTheme: "light",
    },
  ])("$label", async ({ scheme, initialTheme, toggledTheme }) => {
    mockPreferredColorScheme(scheme);

    const { user } = renderApp();

    expectActiveTheme(initialTheme);

    const themeToggleButton = expectThemeToggleButton(getSiteHeader());

    await user.click(themeToggleButton);
    expectActiveTheme(toggledTheme);

    await user.click(themeToggleButton);
    expectActiveTheme(initialTheme);
  });

  it("retains the toggled theme across page navigation and allows toggling on the dashboard page", async () => {
    mockPreferredColorScheme("light");
    mockRepositoryApi();

    const { getPathname, user } = renderApp();

    expectActiveTheme("light");

    await user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("dark");

    await submitRepositoryForm(user);

    await waitForPathname(getPathname, getDashboardPath());
    await screen.findByRole("heading", { name: repositoryOverviewFixture.fullName });

    expectActiveTheme("dark");

    await user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("light");

    const { homeLink } = expectSiteHeader();
    await expectNavigationHome(user, homeLink, getPathname);

    expectActiveTheme("light");
  });

  it.each<{
    label: string;
    systemTheme: Theme;
    toggledTheme: Theme;
  }>([
    {
      label:
        "persists the toggled dark theme in localStorage across reloads even when the system prefers light",
      systemTheme: "light",
      toggledTheme: "dark",
    },
    {
      label:
        "persists the toggled light theme in localStorage across reloads even when the system prefers dark",
      systemTheme: "dark",
      toggledTheme: "light",
    },
  ])("$label", async ({ systemTheme, toggledTheme }) => {
    mockPreferredColorScheme(systemTheme);

    const firstRender = renderApp();

    expectActiveTheme(systemTheme);

    await firstRender.user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme(toggledTheme);
    expect(window.localStorage.length).toBeGreaterThan(0);

    const reloaded = simulateReload(firstRender.unmount);
    expectActiveTheme(toggledTheme);

    simulateReload(reloaded.unmount, { clearStorage: true });
    expectActiveTheme(systemTheme);
  });
});
