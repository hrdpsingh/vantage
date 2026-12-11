import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { HOME_ROUTE } from "../src/utils/routes";
import {
  navigateTo,
  submitRepositorySearch,
  USERNAME_LABEL_PATTERN,
} from "./helpers";

const UNKNOWN_ROUTE = "/non-existent-page";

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
  beforeEach(() => {
    navigateTo(HOME_ROUTE);
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () => new Promise<Response>(() => {}),
    );
  });

  afterEach(() => {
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
});
