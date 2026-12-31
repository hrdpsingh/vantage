import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi } from "../utilities/api-mock";
import { renderAt } from "../utilities/Render";

beforeEach(async () => {
  await renderAt("/");
});

afterEach(cleanup);

async function submitRepository(owner: string, repository: string) {
  const user = userEvent.setup();

  await user.type(screen.getByRole("textbox", { name: /owner/i }), owner);
  await user.type(
    screen.getByRole("textbox", { name: /repository/i }),
    repository,
  );
  await user.click(screen.getByRole("button", { name: /submit/i }));
}

describe("input field", () => {
  test("owner", () => {
    expect(screen.queryByRole("textbox", { name: /owner/i })).not.toBeNull();
  });

  test("repository", () => {
    expect(
      screen.queryByRole("textbox", { name: /repository/i }),
    ).not.toBeNull();
  });
});

describe("submit button", () => {
  afterEach(() => {
    mock.restore();
  });

  test("loading animation during wait", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    const findButton = (busy: boolean) =>
      screen.findByRole("button", { name: /submit/i, busy });

    mockApi(promise);
    await submitRepository("octocat", "missing");
    expect(await findButton(true)).not.toBeNull();

    resolve();
    expect(await findButton(false)).not.toBeNull();
  });
});

describe("details submitted", () => {
  beforeEach(() => {
    mockApi();
  });

  afterEach(() => {
    mock.restore();
  });

  describe("valid", () => {
    test("navigate to dashboard page", async () => {
      await submitRepository("octocat", "hello-world");

      await waitFor(() => {
        expect(window.location.pathname).toBe("/octocat/hello-world");
      });
    });
  });

  describe("invalid", () => {
    test("show not found message", async () => {
      await submitRepository("octocat", "missing");

      expect(await screen.findByText(/not found/i)).not.toBeNull();
    });
  });
});
