import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi } from "../utilities/api-mock";
import { renderAt } from "../utilities/Render";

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

describe("home page", () => {
  describe("repository form", () => {
    describe("display", () => {
      describe("input field", () => {
        test("owner", async () => {
          await renderAt("/");

          expect(
            screen.queryByRole("textbox", { name: /owner/i }),
          ).not.toBeNull();
        });

        test("repository", async () => {
          await renderAt("/");

          expect(
            screen.queryByRole("textbox", { name: /repository/i }),
          ).not.toBeNull();
        });
      });

      test("submit button", async () => {
        await renderAt("/");

        expect(
          screen.queryByRole("button", { name: /submit/i }),
        ).not.toBeNull();
      });
    });

    describe("owner and repository entered", () => {
      beforeEach(() => {
        mockApi();
      });

      afterEach(() => {
        mock.restore();
      });

      test("show loading animation while waiting", async () => {
        const { promise, resolve } = Promise.withResolvers<void>();
        mockApi(promise);

        await renderAt("/");
        expect(screen.queryByRole("status", { name: /loading/i })).toBeNull();

        await submitRepository("octocat", "hello-world");
        expect(
          await screen.findByRole("status", { name: /loading/i }),
        ).not.toBeNull();

        resolve();
        await waitFor(() => {
          expect(screen.queryByRole("status", { name: /loading/i })).toBeNull();
        });
      });

      describe("valid", () => {
        test("navigate to dashboard page", async () => {
          await renderAt("/");
          await submitRepository("octocat", "hello-world");

          await waitFor(() => {
            expect(window.location.pathname).toBe("/octocat/hello-world");
          });
        });
      });

      describe("invalid", () => {
        test("show not found error", async () => {
          await renderAt("/");
          await submitRepository("octocat", "missing");

          expect(await screen.findByText(/not found/i)).not.toBeNull();
        });
      });
    });
  });
});
