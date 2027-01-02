import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

beforeEach(async () => {
  await renderAt("/authentication");
});

afterEach(cleanup);

describe("OAuth", () => {
  test("sign in to continue message", () => {
    expect(screen.queryByText(/sign in to continue/i)).not.toBeNull();
  });

  describe("continue with Google button", () => {
    test("Google logo", () => {
      const link = screen.getByRole("link", { name: /continue with google/i });

      expect(
        within(link).queryByRole("img", { name: /google/i }),
      ).not.toBeNull();
    });
  });
});
