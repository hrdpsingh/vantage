import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import type { RepositoryResponse } from "../src/utils/api";
import { HOME_ROUTE } from "../src/utils/routes";
import repositoryMock from "./mocks/repository.json";

const VALID_USERNAME = "octocat";
const VALID_REPOSITORY = "Hello-World";
const EXPECTED_REPOSITORY_ENDPOINT = `/repos/${VALID_USERNAME}/${VALID_REPOSITORY}`;
const HTTP_STATUS_OK = 200;
const HTTP_STATUS_NOT_FOUND = 404;
const CONTENT_TYPE_HEADER = "Content-Type";
const JSON_CONTENT_TYPE = "application/json";

const USERNAME_LABEL_PATTERN = /username/i;
const REPOSITORY_LABEL_PATTERN = /repository/i;
const SUBMIT_BUTTON_PATTERN = /dashboard/i;
const DASHBOARD_HEADING_PATTERN = /dashboard/i;

const MOCK_REPOSITORY: RepositoryResponse = repositoryMock;

/**
 * Extracts the request URL string from any supported Fetch API input so tests
 * remain decoupled from whether the client passes a string, URL, or Request.
 *
 * @param input - Fetch request input.
 * @returns Normalized request URL string.
 */
function extractRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }
  if (input instanceof URL) {
    return input.toString();
  }
  return input.url;
}

/**
 * Creates a mocked fetch implementation backed by captured repository fixture
 * data to avoid hitting rate-limited GitHub endpoints during test runs.
 *
 * @returns Vitest mock function implementing the Fetch API.
 */
function createRepositoryFetchMock() {
  return vi.fn<typeof fetch>((input: RequestInfo | URL): Promise<Response> => {
    const requestUrl = extractRequestUrl(input);

    if (requestUrl.includes(EXPECTED_REPOSITORY_ENDPOINT)) {
      return Promise.resolve(
        new Response(JSON.stringify(MOCK_REPOSITORY), {
          status: HTTP_STATUS_OK,
          headers: { [CONTENT_TYPE_HEADER]: JSON_CONTENT_TYPE },
        }),
      );
    }

    return Promise.resolve(
      new Response(null, { status: HTTP_STATUS_NOT_FOUND }),
    );
  });
}

describe("Home to Dashboard navigation", () => {
  let fetchMock: ReturnType<typeof createRepositoryFetchMock>;

  beforeEach(() => {
    // Reset browser location so each test begins on the home route.
    window.history.pushState({}, "", HOME_ROUTE);
    fetchMock = createRepositoryFetchMock();
    vi.spyOn(globalThis, "fetch").mockImplementation(fetchMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("navigates to the dashboard page when a valid username and repository are entered", async () => {
    render(<App />);

    const usernameInput = screen.getByLabelText(USERNAME_LABEL_PATTERN);
    const repositoryInput = screen.getByLabelText(REPOSITORY_LABEL_PATTERN);
    const submitButton = screen.getByRole("button", {
      name: SUBMIT_BUTTON_PATTERN,
    });

    fireEvent.change(usernameInput, { target: { value: VALID_USERNAME } });
    fireEvent.change(repositoryInput, { target: { value: VALID_REPOSITORY } });
    fireEvent.click(submitButton);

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

    const calledUrls = fetchMock.mock.calls.map(([input]) =>
      extractRequestUrl(input),
    );
    expect(
      calledUrls.some((url) => url.includes(EXPECTED_REPOSITORY_ENDPOINT)),
    ).toBe(true);
  });
});
