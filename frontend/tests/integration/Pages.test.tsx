import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

afterEach(cleanup);

describe("home page", () => {
  test("displayed when base URL is visited", async () => {
    await renderAt("/");

    const page = within(screen.getByRole("main"));

    expect(
      page.queryByRole("heading", { level: 1, name: /vantage/i }),
    ).not.toBeNull();
  });
});
