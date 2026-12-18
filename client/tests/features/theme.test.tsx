import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { openDashboard } from "../helpers/dashboard";
import { createMatchMedia } from "../helpers/matchMedia";
import { mockRepositoryApi } from "../helpers/msw";
import { navigateToDashboard } from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";
import { expectNavigationHome, expectSiteHeader, getSiteHeader } from "../helpers/siteHeader";

type Theme = "light" | "dark";
type PreferredColorScheme = Theme | "no-preference";

function mockPreferredColorScheme(scheme: PreferredColorScheme) {
  const schemePattern =
    scheme === "no-preference" ? null : new RegExp(`\\(prefers-color-scheme:\\s*${scheme}\\)`, "i");

  vi.stubGlobal(
    "matchMedia",
    createMatchMedia((query) => schemePattern?.test(query) ?? false),
  );
}

function expectActiveTheme(theme: Theme) {
  expect(document.documentElement).toHaveAttribute("data-theme", theme);
}

function expectThemeToggleButton() {
  const button = within(getSiteHeader()).getByRole("button", { name: /toggle theme/i });
  expect(button).toBeVisible();
  return button;
}

async function toggleThemeAndExpect(user: UserEvent, expectedTheme: Theme) {
  await user.click(expectThemeToggleButton());
  expectActiveTheme(expectedTheme);
}

function simulateReload(unmount: () => void, { clearStorage = false } = {}) {
  unmount();

  if (clearStorage) {
    window.localStorage.clear();
  }

  document.documentElement.removeAttribute("data-theme");

  return renderApp();
}

describe("Site header - theme", () => {
  it.each<{ label: string; renderPage: () => void | Promise<void> }>([
    {
      label: "the home page",
      renderPage: () => {
        renderApp();
      },
    },
    {
      label: "the dashboard page",
      renderPage: async () => {
        await openDashboard();
        await screen.findByRole("heading", { name: repositoryOverviewFixture.fullName });
      },
    },
    {
      label: "an unmatched route",
      renderPage: () => {
        renderApp(["/unknown-page"]);
      },
    },
  ])("displays a button to toggle theme in the site header on $label", async ({ renderPage }) => {
    await renderPage();

    expectThemeToggleButton();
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

    await toggleThemeAndExpect(user, toggledTheme);
    await toggleThemeAndExpect(user, initialTheme);
  });

  it("retains the toggled theme across page navigation and allows toggling on the dashboard page", async () => {
    mockPreferredColorScheme("light");
    mockRepositoryApi();

    const { getPathname, user } = renderApp();

    expectActiveTheme("light");
    await toggleThemeAndExpect(user, "dark");

    await navigateToDashboard(user, getPathname);
    await screen.findByRole("heading", { name: repositoryOverviewFixture.fullName });

    expectActiveTheme("dark");
    await toggleThemeAndExpect(user, "light");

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
    await toggleThemeAndExpect(firstRender.user, toggledTheme);
    expect(window.localStorage.length).toBeGreaterThan(0);

    const reloaded = simulateReload(firstRender.unmount);
    expectActiveTheme(toggledTheme);

    simulateReload(reloaded.unmount, { clearStorage: true });
    expectActiveTheme(systemTheme);
  });
});
