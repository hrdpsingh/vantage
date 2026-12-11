import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { HOME_ROUTE } from "../src/utils/routes";

const VALID_USERNAME = "octocat";
const VALID_REPOSITORY = "Hello-World";
const UNKNOWN_ROUTE = "/non-existent-page";

const USERNAME_LABEL_PATTERN = /username/i;
const REPOSITORY_LABEL_PATTERN = /repository/i;
const SUBMIT_BUTTON_PATTERN = /dashboard/i;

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

function submitRepositorySearch() {
  const usernameInput = screen.getByLabelText(USERNAME_LABEL_PATTERN);
  const repositoryInput = screen.getByLabelText(REPOSITORY_LABEL_PATTERN);
  const submitButton = screen.getByRole("button", {
    name: SUBMIT_BUTTON_PATTERN,
  });

  fireEvent.change(usernameInput, { target: { value: VALID_USERNAME } });
  fireEvent.change(repositoryInput, { target: { value: VALID_REPOSITORY } });
  fireEvent.click(submitButton);
}

describe("Site header", () => {
  beforeEach(() => {
    window.history.pushState({}, "", HOME_ROUTE);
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
    expect(dashboardHeader).toBeVisible();
    expect(dashboardHeader).not.toBeEmptyDOMElement();
    expect(dashboardHeader.textContent).toBe(homeHeaderText);

    const trailingContent = Array.from(container.querySelectorAll("*")).find(
      (element): element is HTMLElement =>
        element instanceof HTMLElement &&
        element !== dashboardHeader &&
        !dashboardHeader.contains(element) &&
        !element.contains(dashboardHeader) &&
        Boolean(element.textContent.trim()),
    );
    expect(trailingContent).toBeDefined();
    if (trailingContent) {
      expectSiteHeaderAtTopBefore(dashboardHeader, trailingContent);
    }
  });

  it("displays a site header on an unmatched route", () => {
    window.history.pushState({}, "", UNKNOWN_ROUTE);
    render(<App />);

    const header = screen.getByRole("banner");
    expect(header).toBeVisible();
    expect(header).not.toBeEmptyDOMElement();
  });
});
