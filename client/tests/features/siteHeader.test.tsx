import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { expectElementBefore } from "../helpers/dom";
import { mockRepositoryApi } from "../helpers/msw";
import { openRepositoryDashboard, submitRepositoryForm } from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";

type Theme = "light" | "dark";
type PreferredColorScheme = Theme | "no-preference";

function mockPreferredColorScheme(scheme: PreferredColorScheme) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches:
        (scheme === "dark" && /\(prefers-color-scheme:\s*dark\)/i.test(query)) ||
        (scheme === "light" && /\(prefers-color-scheme:\s*light\)/i.test(query)),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function expectActiveTheme(theme: Theme) {
  expect(document.documentElement).toHaveAttribute("data-theme", theme);
}

function simulateReload(
  unmount: () => void,
  options: { clearStorage?: boolean; initialEntries?: string[] } = {},
) {
  unmount();

  if (options.clearStorage) {
    window.localStorage.clear();
  }

  document.documentElement.removeAttribute("data-theme");

  return renderApp(options.initialEntries);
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

  it("defaults to the light theme when no color scheme preference is set and toggles between light and dark", async () => {
    mockPreferredColorScheme("no-preference");

    const { user } = renderApp(["/"]);

    expectActiveTheme("light");

    const themeToggleButton = expectThemeToggleButton(getSiteHeader());

    await user.click(themeToggleButton);
    expectActiveTheme("dark");

    await user.click(themeToggleButton);
    expectActiveTheme("light");
  });

  it("uses the dark theme when the system prefers dark color scheme and toggles between dark and light", async () => {
    mockPreferredColorScheme("dark");

    const { user } = renderApp(["/"]);

    expectActiveTheme("dark");

    const themeToggleButton = expectThemeToggleButton(getSiteHeader());

    await user.click(themeToggleButton);
    expectActiveTheme("light");

    await user.click(themeToggleButton);
    expectActiveTheme("dark");
  });

  it("retains the toggled theme across page navigation and allows toggling on the dashboard page", async () => {
    mockPreferredColorScheme("light");
    mockRepositoryApi();

    const { getPathname, user } = renderApp(["/"]);

    expectActiveTheme("light");

    await user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("dark");

    await submitRepositoryForm(user);

    await waitFor(() => {
      expect(getPathname()).toBe(
        `/dashboard/${repositoryOverviewFixture.owner}/${repositoryOverviewFixture.name}`,
      );
    });
    await screen.findByRole("heading", { name: repositoryOverviewFixture.fullName });

    expectActiveTheme("dark");

    await user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("light");

    const { homeLink } = expectSiteHeader();
    await expectNavigationHome(user, homeLink, getPathname);

    expectActiveTheme("light");
  });

  it("persists the toggled dark theme in localStorage across reloads even when the system prefers light", async () => {
    mockPreferredColorScheme("light");

    const firstRender = renderApp(["/"]);

    expectActiveTheme("light");

    await firstRender.user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("dark");
    expect(window.localStorage.length).toBeGreaterThan(0);

    const reloaded = simulateReload(firstRender.unmount);
    expectActiveTheme("dark");

    simulateReload(reloaded.unmount, { clearStorage: true });
    expectActiveTheme("light");
  });

  it("persists the toggled light theme in localStorage across reloads even when the system prefers dark", async () => {
    mockPreferredColorScheme("dark");

    const firstRender = renderApp(["/"]);

    expectActiveTheme("dark");

    await firstRender.user.click(expectThemeToggleButton(getSiteHeader()));
    expectActiveTheme("light");
    expect(window.localStorage.length).toBeGreaterThan(0);

    const reloaded = simulateReload(firstRender.unmount);
    expectActiveTheme("light");

    simulateReload(reloaded.unmount, { clearStorage: true });
    expectActiveTheme("dark");
  });
});
