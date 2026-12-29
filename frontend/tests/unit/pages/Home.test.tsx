import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../../utilities/Render";

afterEach(cleanup);

describe("visible", () => {
  test("input fields for owner and repository", async () => {
    await renderAt("/");

    const page = within(screen.getByRole("main"));

    expect(page.queryByRole("textbox", { name: /owner/i })).not.toBeNull();
    expect(page.queryByRole("textbox", { name: /repository/i })).not.toBeNull();
  });

  test("submit button", async () => {
    await renderAt("/");

    const page = within(screen.getByRole("main"));
    const button = page.queryByRole<HTMLButtonElement>("button");

    expect(button?.type).toBe("submit");
  });
});
