import { act, screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { openDashboard } from "../helpers/dashboard";
import { createMatchMediaController } from "../helpers/matchMedia";
import { mockRepositoryApi } from "../helpers/msw";
import { navigateToDashboard } from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";
import { expectNavigationHome, expectSiteHeader, getSiteHeader } from "../helpers/siteHeader";
import scenarios from "../scenarios.json" with { type: "json" };

type ResolvedTheme = "light" | "dark";
type ThemeOption = ResolvedTheme | "system";
type PreferredColorScheme = ResolvedTheme | "no-preference";

interface PreferredColorSchemeController {
  getScheme: () => PreferredColorScheme;
  setScheme: (scheme: PreferredColorScheme) => void;
}

function createPreferredColorSchemeMatcher(scheme: PreferredColorScheme) {
  const schemePattern =
    scheme === "no-preference" ? null : new RegExp(`\\(prefers-color-scheme:\\s*${scheme}\\)`, "i");

  return (query: string) => schemePattern?.test(query) ?? false;
}

function mockPreferredColorScheme(
  initialScheme: PreferredColorScheme,
): PreferredColorSchemeController {
  let currentScheme = initialScheme;
  const controller = createMatchMediaController(createPreferredColorSchemeMatcher(currentScheme));

  vi.stubGlobal("matchMedia", controller.matchMedia);

  return {
    getScheme: () => currentScheme,
    setScheme: (nextScheme: PreferredColorScheme) => {
      currentScheme = nextScheme;
      act(() => {
        controller.setMatches(createPreferredColorSchemeMatcher(nextScheme));
      });
    },
  };
}

function resolveSystemTheme(scheme: PreferredColorScheme): ResolvedTheme {
  return scheme === "dark" ? "dark" : "light";
}

function expectActiveTheme(theme: ResolvedTheme) {
  expect(document.documentElement).toHaveAttribute("data-theme", theme);
}

function expectThemeToggleButton() {
  const button = within(getSiteHeader()).getByRole("button", { name: /theme/i });
  expect(button).toBeVisible();
  return button;
}

function getThemeButtonLabelText(button: HTMLElement): string {
  const describedByIds = (button.getAttribute("aria-describedby") ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const describedByText = describedByIds
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");

  return [
    button.getAttribute("aria-label"),
    button.getAttribute("aria-description"),
    button.getAttribute("title"),
    button.textContent,
    describedByText,
  ]
    .filter(Boolean)
    .join(" ");
}

function detectThemeOption(colorScheme: PreferredColorSchemeController): ThemeOption | null {
  const previousScheme = colorScheme.getScheme();

  colorScheme.setScheme("light");
  const themeWhenLight = document.documentElement.getAttribute("data-theme");

  colorScheme.setScheme("dark");
  const themeWhenDark = document.documentElement.getAttribute("data-theme");

  colorScheme.setScheme(previousScheme);

  if (themeWhenLight === "light" && themeWhenDark === "light") {
    return "light";
  }

  if (themeWhenLight === "dark" && themeWhenDark === "dark") {
    return "dark";
  }

  if (themeWhenLight === "light" && themeWhenDark === "dark") {
    return "system";
  }

  return null;
}

function expectThemeOption(option: ThemeOption, colorScheme: PreferredColorSchemeController) {
  const expectedTheme: ResolvedTheme =
    option === "system" ? resolveSystemTheme(colorScheme.getScheme()) : option;

  expectActiveTheme(expectedTheme);
  expect(detectThemeOption(colorScheme)).toBe(option);
  expect(getThemeButtonLabelText(expectThemeToggleButton())).toMatch(
    new RegExp(`\\b${option}\\b`, "i"),
  );
}

async function switchToThemeOption(
  user: UserEvent,
  targetOption: ThemeOption,
  colorScheme: PreferredColorSchemeController,
) {
  for (let step = 0; step < 3; step += 1) {
    if (detectThemeOption(colorScheme) === targetOption) {
      expectThemeOption(targetOption, colorScheme);
      return;
    }

    await user.click(expectThemeToggleButton());
  }

  expectThemeOption(targetOption, colorScheme);
}

function simulateReload(unmount: () => void, { clearStorage = false } = {}) {
  unmount();

  if (clearStorage) {
    window.localStorage.clear();
  }

  document.documentElement.removeAttribute("data-theme");

  return renderApp();
}

describe(scenarios["3"], () => {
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
    initialTheme: ResolvedTheme;
  }>([
    {
      label:
        "defaults to system theme (light) when no color scheme preference is set and cycles through light, dark, and system",
      scheme: "no-preference",
      initialTheme: "light",
    },
    {
      label:
        "defaults to system theme (light) when the system prefers light and cycles through light, dark, and system",
      scheme: "light",
      initialTheme: "light",
    },
    {
      label:
        "defaults to system theme (dark) when the system prefers dark and cycles through light, dark, and system",
      scheme: "dark",
      initialTheme: "dark",
    },
  ])("$label", async ({ scheme, initialTheme }) => {
    const colorScheme = mockPreferredColorScheme(scheme);

    const { user } = renderApp();

    expectActiveTheme(initialTheme);
    expectThemeOption("system", colorScheme);

    await user.click(expectThemeToggleButton());
    const firstOption = detectThemeOption(colorScheme);
    expect(["light", "dark"]).toContain(firstOption);
    expectThemeOption(firstOption!, colorScheme);

    await user.click(expectThemeToggleButton());
    const expectedSecondOption: ResolvedTheme = firstOption === "light" ? "dark" : "light";
    expectThemeOption(expectedSecondOption, colorScheme);

    await user.click(expectThemeToggleButton());
    expectThemeOption("system", colorScheme);

    await user.click(expectThemeToggleButton());
    expectThemeOption(firstOption!, colorScheme);
  });

  it("follows system color scheme changes only when the system option is active", async () => {
    const colorScheme = mockPreferredColorScheme("light");

    const { user } = renderApp();

    expectThemeOption("system", colorScheme);
    expectActiveTheme("light");

    colorScheme.setScheme("dark");
    expectActiveTheme("dark");

    colorScheme.setScheme("light");
    expectActiveTheme("light");

    await switchToThemeOption(user, "light", colorScheme);
    colorScheme.setScheme("dark");
    expectActiveTheme("light");

    await switchToThemeOption(user, "dark", colorScheme);
    colorScheme.setScheme("light");
    expectActiveTheme("dark");

    await switchToThemeOption(user, "system", colorScheme);
    expectActiveTheme("light");

    colorScheme.setScheme("dark");
    expectActiveTheme("dark");
  });

  it("retains the selected theme option across page navigation and allows switching on the dashboard page", async () => {
    const colorScheme = mockPreferredColorScheme("light");
    mockRepositoryApi();

    const { getPathname, user } = renderApp();

    expectThemeOption("system", colorScheme);
    await switchToThemeOption(user, "dark", colorScheme);

    await navigateToDashboard(user, getPathname);
    await screen.findByRole("heading", { name: repositoryOverviewFixture.fullName });

    expectThemeOption("dark", colorScheme);
    await switchToThemeOption(user, "system", colorScheme);

    colorScheme.setScheme("dark");
    expectActiveTheme("dark");

    await switchToThemeOption(user, "light", colorScheme);

    const { homeLink } = expectSiteHeader();
    await expectNavigationHome(user, homeLink, getPathname);

    expectThemeOption("light", colorScheme);
  });

  it.each<{
    label: string;
    systemTheme: ResolvedTheme;
    selectedOption: ResolvedTheme;
  }>([
    {
      label:
        "persists the selected dark theme in localStorage across reloads even when the system prefers light",
      systemTheme: "light",
      selectedOption: "dark",
    },
    {
      label:
        "persists the selected light theme in localStorage across reloads even when the system prefers dark",
      systemTheme: "dark",
      selectedOption: "light",
    },
  ])("$label", async ({ systemTheme, selectedOption }) => {
    const colorScheme = mockPreferredColorScheme(systemTheme);

    const firstRender = renderApp();

    expectThemeOption("system", colorScheme);
    await switchToThemeOption(firstRender.user, selectedOption, colorScheme);
    expect(window.localStorage.length).toBeGreaterThan(0);

    const reloaded = simulateReload(firstRender.unmount);
    expectThemeOption(selectedOption, colorScheme);

    simulateReload(reloaded.unmount, { clearStorage: true });
    expectThemeOption("system", colorScheme);
  });

  it("persists switching back to the system theme across reloads", async () => {
    const colorScheme = mockPreferredColorScheme("light");

    const firstRender = renderApp();

    await switchToThemeOption(firstRender.user, "dark", colorScheme);

    const afterDarkReload = simulateReload(firstRender.unmount);
    expectThemeOption("dark", colorScheme);

    await switchToThemeOption(afterDarkReload.user, "system", colorScheme);

    colorScheme.setScheme("dark");
    const afterSystemDarkReload = simulateReload(afterDarkReload.unmount);
    expectThemeOption("system", colorScheme);

    colorScheme.setScheme("light");
    simulateReload(afterSystemDarkReload.unmount);
    expectThemeOption("system", colorScheme);
  });
});
