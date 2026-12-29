import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, screen } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

afterEach(cleanup);

describe("home page", () => {
  test("displayed when base URL is visited", async () => {
    await renderAt("/");

    expect(screen.queryByRole("main")).not.toBeNull();
  });
});
