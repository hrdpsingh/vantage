import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import type { RepositoryResponse } from "../src/utils/api";
import { HOME_ROUTE } from "../src/utils/routes";
import { createRepositoryResponse } from "./factory";
import {
  navigateTo,
  REPOSITORY_LABEL_PATTERN,
  submitRepositorySearch,
  USERNAME_LABEL_PATTERN,
  VALID_REPOSITORY,
  VALID_USERNAME,
} from "./helpers";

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

function createResponse(body: string, contentType: string): Response {
  return new Response(body, {
    status: HTTP_STATUS_OK,
    headers: { [CONTENT_TYPE_HEADER]: contentType },
  });
}

function createRepositoryFetchMock() {
  return vi.fn<typeof fetch>((input: RequestInfo | URL): Promise<Response> => {
    const requestUrl = extractRequestUrl(input);

    if (isBackendRepositoryRequest(requestUrl)) {
      return Promise.resolve(
        createResponse(JSON.stringify(MOCK_REPOSITORY), JSON_CONTENT_TYPE),
      );
    }

    return Promise.resolve(
      createResponse(SPA_FALLBACK_HTML, HTML_CONTENT_TYPE),
    );
  });
}

type RepositoryFetchMock = ReturnType<typeof createRepositoryFetchMock>;

function renderAndSubmitSearch(username: string, repository: string) {
  render(<App />);
  submitRepositorySearch(username, repository);
}

function expectBackendRepositoryRequested(fetchMock: RepositoryFetchMock) {
  const calledUrls = fetchMock.mock.calls.map(([input]) =>
    extractRequestUrl(input),
  );
  expect(calledUrls.some(isBackendRepositoryRequest)).toBe(true);
}

function expectMetricDisplayed(
  labelPattern: RegExp,
  expectedValue: string | RegExp,
) {
  expect(screen.getByText(labelPattern)).toBeInTheDocument();
  expect(screen.getByText(expectedValue)).toBeInTheDocument();
}

describe("Home to Dashboard navigation", () => {
  let fetchMock: RepositoryFetchMock;

  beforeEach(() => {
    navigateTo(HOME_ROUTE);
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

    expectMetricDisplayed(STARS_LABEL_PATTERN, String(MOCK_REPOSITORY.stars));
    expectMetricDisplayed(
      ISSUES_LABEL_PATTERN,
      String(MOCK_REPOSITORY.issue_count),
    );
    expectMetricDisplayed(
      FORKS_LABEL_PATTERN,
      String(MOCK_REPOSITORY.fork_count),
    );
    expectMetricDisplayed(
      SIZE_LABEL_PATTERN,
      new RegExp(`^${String(MOCK_REPOSITORY.repository_size)}(\\s*kb)?$`, "i"),
    );

    const matchingRepositoryLinks = screen
      .getAllByRole("link")
      .filter(
        (link) => link.getAttribute("href") === MOCK_REPOSITORY.repository_link,
      );
    expect(matchingRepositoryLinks).toHaveLength(1);

    expectBackendRepositoryRequested(fetchMock);
  });
});
