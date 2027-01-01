import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

const PAGE_PATHS = ["/", "/authentication", "/oven-sh/bun"];

afterEach(cleanup);

function getHeader() {
  return within(screen.getByRole("banner"));
}

describe("website logo", () => {
  test("link to home page", async () => {
    await renderAt("/authentication");

    const link = getHeader().getByRole("link", { name: /vantage/i });

    expect(link.getAttribute("href")).toBe("/");
  });
});

test("change theme button", async () => {
  await renderAt("/");

  expect(getHeader().queryByRole("button", { name: /theme/i })).not.toBeNull();
});

test("visible on every page", async () => {
  for (const path of PAGE_PATHS) {
    await renderAt(path);

    expect(screen.queryByRole("banner"), path).not.toBeNull();
    cleanup();
  }
});

describe("sign in button", () => {
  test("lead to authentication page", async () => {
    await renderAt("/");

    const link = getHeader().getByRole("link", { name: /sign ?in/i });

    expect(link.getAttribute("href")).toBe("/authentication");
  });

  test("not visible on authentication page", async () => {
    await renderAt("/");
    expect(
      getHeader().queryByRole("link", { name: /sign ?in/i }),
    ).not.toBeNull();
    cleanup();

    await renderAt("/authentication");
    expect(getHeader().queryByRole("link", { name: /sign ?in/i })).toBeNull();
  });
});
