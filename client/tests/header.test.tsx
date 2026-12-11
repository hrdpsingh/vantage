import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { HOME_ROUTE } from "../src/utils/routes";
import {
  navigateTo,
  submitRepositorySearch,
  USERNAME_LABEL_PATTERN,
} from "./helpers";

const UNKNOWN_ROUTE = "/non-existent-page";
const THEME_SWITCHER_NAME_PATTERN = /(theme|dark|light)/i;

const THEME_ATTRIBUTES = [
  "data-theme",
  "data-color-scheme",
  "data-mode",
] as const;
const DARK_THEME_CLASSES = new Set([
  "dark",
  "theme-dark",
  "dark-theme",
  "dark-mode",
]);
const LIGHT_THEME_CLASSES = new Set([
  "light",
  "theme-light",
  "light-theme",
  "light-mode",
]);

type SiteTheme = "light" | "dark";

function snapshotAttributes(element: HTMLElement): Map<string, string> {
  return new Map(
    Array.from(element.attributes, (attribute) => [
      attribute.name,
      attribute.value,
    ]),
  );
}

function restoreAttributes(
  element: HTMLElement,
  snapshot: Map<string, string>,
): void {
  for (const attribute of Array.from(element.attributes)) {
    if (!snapshot.has(attribute.name)) {
      element.removeAttribute(attribute.name);
    }
  }

  for (const [name, value] of snapshot) {
    element.setAttribute(name, value);
  }
}

function normalizeThemeValue(value: string | null): SiteTheme | null {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "dark" || normalized === "light") {
    return normalized;
  }
  return null;
}

function readElementTheme(element: HTMLElement): SiteTheme | null {
  for (const attribute of THEME_ATTRIBUTES) {
    const attributeTheme = normalizeThemeValue(element.getAttribute(attribute));
    if (attributeTheme) {
      return attributeTheme;
    }
  }

  for (const className of element.classList) {
    const normalized = className.toLowerCase();
    if (DARK_THEME_CLASSES.has(normalized)) {
      return "dark";
    }
    if (LIGHT_THEME_CLASSES.has(normalized)) {
      return "light";
    }
  }

  return normalizeThemeValue(element.style.colorScheme);
}

function detectSiteTheme(
  container: HTMLElement,
  header: HTMLElement,
): SiteTheme | null {
  const targets: HTMLElement[] = [document.documentElement, document.body];

  if (
    container.children.length === 1 &&
    container.firstElementChild instanceof HTMLElement &&
    container.firstElementChild !== header
  ) {
    targets.push(container.firstElementChild);
  }

  for (const target of targets) {
    const theme = readElementTheme(target);
    if (theme) {
      return theme;
    }
  }

  return null;
}

function getThemeSwitcherButton(): HTMLElement {
  const header = screen.getByRole("banner");
  return within(header).getByRole("button", {
    name: THEME_SWITCHER_NAME_PATTERN,
  });
}

function expectThemeSwitcherToToggleSiteTheme(container: HTMLElement): void {
  const header = screen.getByRole("banner");
  const themeSwitcher = getThemeSwitcherButton();

  expect(themeSwitcher).toBeVisible();

  const initialTheme = detectSiteTheme(container, header);

  fireEvent.click(themeSwitcher);
  const toggledTheme = detectSiteTheme(container, screen.getByRole("banner"));
  expect(toggledTheme).not.toBe(initialTheme);

  fireEvent.click(getThemeSwitcherButton());
  const restoredTheme = detectSiteTheme(container, screen.getByRole("banner"));
  expect(restoredTheme).toBe(initialTheme);
}

function expectSiteHeaderAtTopBefore(
  header: HTMLElement,
  pageContent: HTMLElement,
) {
  expect(header).toBeVisible();
  expect(header).not.toBeEmptyDOMElement();
  expect(header).not.toContainElement(pageContent);
  expect(header.compareDocumentPosition(pageContent)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

function findPageContentOutsideHeader(
  container: HTMLElement,
  header: HTMLElement,
): HTMLElement | undefined {
  return Array.from(container.querySelectorAll("*")).find(
    (element): element is HTMLElement =>
      element instanceof HTMLElement &&
      element !== header &&
      !header.contains(element) &&
      !element.contains(header) &&
      Boolean(element.textContent.trim()),
  );
}

describe("Site header", () => {
  let initialHtmlAttributes: Map<string, string>;
  let initialBodyAttributes: Map<string, string>;

  beforeEach(() => {
    initialHtmlAttributes = snapshotAttributes(document.documentElement);
    initialBodyAttributes = snapshotAttributes(document.body);
    window.localStorage.clear();
    navigateTo(HOME_ROUTE);
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () => new Promise<Response>(() => {}),
    );
  });

  afterEach(() => {
    restoreAttributes(document.documentElement, initialHtmlAttributes);
    restoreAttributes(document.body, initialBodyAttributes);
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("displays a consistent site header at the top of the home and dashboard pages", () => {
    const { container } = render(<App />);

    const homeHeader = screen.getByRole("banner");
    const usernameInput = screen.getByLabelText(USERNAME_LABEL_PATTERN);
    expectSiteHeaderAtTopBefore(homeHeader, usernameInput);
    const homeHeaderText = homeHeader.textContent;

    submitRepositorySearch();

    expect(window.location.pathname).not.toBe(HOME_ROUTE);
    expect(
      screen.queryByLabelText(USERNAME_LABEL_PATTERN),
    ).not.toBeInTheDocument();

    const dashboardHeader = screen.getByRole("banner");
    expect(dashboardHeader.textContent).toBe(homeHeaderText);

    const trailingContent = findPageContentOutsideHeader(
      container,
      dashboardHeader,
    );
    expect(trailingContent).toBeDefined();
    if (trailingContent) {
      expectSiteHeaderAtTopBefore(dashboardHeader, trailingContent);
    }
  });

  it("displays a site header on an unmatched route", () => {
    navigateTo(UNKNOWN_ROUTE);
    render(<App />);

    const header = screen.getByRole("banner");
    expect(header).toBeVisible();
    expect(header).not.toBeEmptyDOMElement();
  });

  it("changes the site theme when the theme switcher button is clicked on the home page", () => {
    const { container } = render(<App />);

    expectThemeSwitcherToToggleSiteTheme(container);
  });

  it("changes the site theme when the theme switcher button is clicked on the dashboard page", () => {
    const { container } = render(<App />);

    submitRepositorySearch();

    expect(window.location.pathname).not.toBe(HOME_ROUTE);
    expect(
      screen.queryByLabelText(USERNAME_LABEL_PATTERN),
    ).not.toBeInTheDocument();

    expectThemeSwitcherToToggleSiteTheme(container);
  });

  it("changes the site theme when the theme switcher button is clicked on an unmatched route", () => {
    navigateTo(UNKNOWN_ROUTE);
    const { container } = render(<App />);

    expectThemeSwitcherToToggleSiteTheme(container);
  });
});
