import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import type { RepositoryResponse } from "../src/utils/api";
import { HOME_ROUTE } from "../src/utils/routes";
import { createRepositoryResponse } from "./factory";

const VALID_USERNAME = "octocat";
const VALID_REPOSITORY = "Hello-World";
const EXPECTED_REPOSITORY_ENDPOINT = `/repos/${VALID_USERNAME}/${VALID_REPOSITORY}`;
const BACKEND_API_ORIGINS = new Set([
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);
const HTTP_STATUS_OK = 200;
const CONTENT_TYPE_HEADER = "Content-Type";
const JSON_CONTENT_TYPE = "application/json";
const HTML_CONTENT_TYPE = "text/html";
const SPA_FALLBACK_HTML = "<!doctype html><html><body></body></html>";

const USERNAME_LABEL_PATTERN = /username/i;
const REPOSITORY_LABEL_PATTERN = /repository/i;
const SUBMIT_BUTTON_PATTERN = /dashboard/i;
const DASHBOARD_HEADING_PATTERN = /dashboard/i;
const STARS_LABEL_PATTERN = /stars/i;
const ISSUES_LABEL_PATTERN = /issues/i;
const FORKS_LABEL_PATTERN = /forks/i;
const SIZE_LABEL_PATTERN = /size/i;

const MOCK_REPOSITORY: RepositoryResponse = createRepositoryResponse();

function extractRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }
  if (input instanceof URL) {
    return input.toString();
  }
  return input.url;
}

function isBackendRepositoryRequest(requestUrl: string): boolean {
  try {
    const parsedUrl = new URL(requestUrl);
    return (
      BACKEND_API_ORIGINS.has(parsedUrl.origin) &&
      parsedUrl.pathname === EXPECTED_REPOSITORY_ENDPOINT
    );
  } catch {
    return false;
  }
}

function createRepositoryFetchMock() {
  return vi.fn<typeof fetch>((input: RequestInfo | URL): Promise<Response> => {
    const requestUrl = extractRequestUrl(input);

    if (isBackendRepositoryRequest(requestUrl)) {
      return Promise.resolve(
        new Response(JSON.stringify(MOCK_REPOSITORY), {
          status: HTTP_STATUS_OK,
          headers: { [CONTENT_TYPE_HEADER]: JSON_CONTENT_TYPE },
        }),
      );
    }

    return Promise.resolve(
      new Response(SPA_FALLBACK_HTML, {
        status: HTTP_STATUS_OK,
        headers: { [CONTENT_TYPE_HEADER]: HTML_CONTENT_TYPE },
      }),
    );
  });
}

type RepositoryFetchMock = ReturnType<typeof createRepositoryFetchMock>;

function renderAndSubmitSearch(username: string, repository: string) {
  render(<App />);

  const usernameInput = screen.getByLabelText(USERNAME_LABEL_PATTERN);
  const repositoryInput = screen.getByLabelText(REPOSITORY_LABEL_PATTERN);
  const submitButton = screen.getByRole("button", {
    name: SUBMIT_BUTTON_PATTERN,
  });

  fireEvent.change(usernameInput, { target: { value: username } });
  fireEvent.change(repositoryInput, { target: { value: repository } });
  fireEvent.click(submitButton);
}

function expectBackendRepositoryRequested(fetchMock: RepositoryFetchMock) {
  const calledUrls = fetchMock.mock.calls.map(([input]) =>
    extractRequestUrl(input),
  );
  expect(calledUrls.some(isBackendRepositoryRequest)).toBe(true);
}

describe("Home to Dashboard navigation", () => {
  let fetchMock: RepositoryFetchMock;

  beforeEach(() => {
    window.history.pushState({}, "", HOME_ROUTE);
    fetchMock = createRepositoryFetchMock();
    vi.spyOn(globalThis, "fetch").mockImplementation(fetchMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("navigates to the dashboard page when a valid username and repository are entered", async () => {
    renderAndSubmitSearch(VALID_USERNAME, VALID_REPOSITORY);

    const dashboardHeading = await screen.findByRole("heading", {
      name: DASHBOARD_HEADING_PATTERN,
    });

    expect(dashboardHeading).toBeInTheDocument();
    expect(screen.getByText(MOCK_REPOSITORY.name)).toBeInTheDocument();
    expect(
      screen.queryByLabelText(USERNAME_LABEL_PATTERN),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(REPOSITORY_LABEL_PATTERN),
    ).not.toBeInTheDocument();

    expectBackendRepositoryRequested(fetchMock);
  });

  it("displays basic repository details when a valid username and repository are entered on the home page", async () => {
    renderAndSubmitSearch(VALID_USERNAME, VALID_REPOSITORY);

    const logo = await screen.findByRole("img");
    expect(logo).toHaveAttribute("src", MOCK_REPOSITORY.logo);

    expect(screen.getByText(MOCK_REPOSITORY.name)).toBeInTheDocument();

    expect(screen.getByText(STARS_LABEL_PATTERN)).toBeInTheDocument();
    expect(screen.getByText(String(MOCK_REPOSITORY.stars))).toBeInTheDocument();

    expect(screen.getByText(ISSUES_LABEL_PATTERN)).toBeInTheDocument();
    expect(
      screen.getByText(String(MOCK_REPOSITORY.issue_count)),
    ).toBeInTheDocument();

    expect(screen.getByText(FORKS_LABEL_PATTERN)).toBeInTheDocument();
    expect(
      screen.getByText(String(MOCK_REPOSITORY.fork_count)),
    ).toBeInTheDocument();

    expect(screen.getByText(SIZE_LABEL_PATTERN)).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(
          `^${String(MOCK_REPOSITORY.repository_size)}(\\s*kb)?$`,
          "i",
        ),
      ),
    ).toBeInTheDocument();

    const matchingRepositoryLinks = screen
      .getAllByRole("link")
      .filter(
        (link) => link.getAttribute("href") === MOCK_REPOSITORY.repository_link,
      );
    expect(matchingRepositoryLinks).toHaveLength(1);

    expectBackendRepositoryRequested(fetchMock);
  });
});
