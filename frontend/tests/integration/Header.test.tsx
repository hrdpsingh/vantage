import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

const PAGE_PATHS = ["/", "/authentication", "/oven-sh/bun"];

afterEach(cleanup);

describe("website header", () => {
  describe("display", () => {
    test("website name", async () => {
      await renderAt("/");

      const header = within(screen.getByRole("banner"));

      expect(header.queryByText(/vantage/i)).not.toBeNull();
    });

    test("change theme button", async () => {
      await renderAt("/");

      const header = within(screen.getByRole("banner"));

      expect(header.queryByRole("button", { name: /theme/i })).not.toBeNull();
    });
  });

  test("visible on every page", async () => {
    for (const path of PAGE_PATHS) {
      await renderAt(path);

      expect(screen.queryByRole("banner")).not.toBeNull();
      cleanup();
    }
  });

  test("links to home page through website name", async () => {
    await renderAt("/authentication");

    const header = within(screen.getByRole("banner"));
    const link = header.getByRole("link", { name: /vantage/i });

    expect(link.getAttribute("href")).toBe("/");
  });
});
