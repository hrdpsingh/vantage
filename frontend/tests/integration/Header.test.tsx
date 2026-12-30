import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

const PAGE_PATHS = ["/", "/authentication", "/oven-sh/bun"];

afterEach(cleanup);

function getHeader() {
  return within(screen.getByRole("banner"));
}

describe("website header", () => {
  describe("display", () => {
    beforeEach(async () => {
      await renderAt("/");
    });

    test("website name", () => {
      expect(getHeader().queryByText(/vantage/i)).not.toBeNull();
    });

    test("change theme button", () => {
      expect(
        getHeader().queryByRole("button", { name: /theme/i }),
      ).not.toBeNull();
    });
  });

  test.each(PAGE_PATHS)("visible on %s", async (path) => {
    await renderAt(path);

    expect(screen.queryByRole("banner")).not.toBeNull();
  });

  test("links to home page through website name", async () => {
    await renderAt("/authentication");

    const link = getHeader().getByRole("link", { name: /vantage/i });

    expect(link.getAttribute("href")).toBe("/");
  });
});
