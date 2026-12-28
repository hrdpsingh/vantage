import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, screen, within } from "@testing-library/react";

const PAGE_PATHS = ["/", "/authentication", "/oven-sh/bun"];

async function renderAt(path: string) {
  window.history.pushState({}, "", path);
  const { App } = await import("../../source/App");
  render(<App />);
}

afterEach(cleanup);

describe("website header", () => {
  test("visible on every page", async () => {
    for (const path of PAGE_PATHS) {
      await renderAt(path);

      expect(screen.queryByRole("banner")).not.toBeNull();
      cleanup();
    }
  });

  test("links to home page", async () => {
    await renderAt("/authentication");

    const header = within(screen.getByRole("banner"));
    const link = header.getByRole("link", { name: /vantage/i });

    expect(link.getAttribute("href")).toBe("/");
  });
});
