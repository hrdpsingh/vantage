import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, screen } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

afterEach(cleanup);

describe("home page", () => {
  describe("input field", () => {
    test("owner", async () => {
      await renderAt("/");

      expect(screen.queryByRole("textbox", { name: /owner/i })).not.toBeNull();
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

    expect(screen.queryByRole("button", { name: /submit/i })).not.toBeNull();
  });
});
