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
    function getButton() {
      return within(screen.getByRole("link", { name: /google/i }));
    }

    test("Google logo", () => {
      expect(
        getButton().queryByRole("img", { name: /google/i }),
      ).not.toBeNull();
    });

    test("Continue with Google message", () => {
      expect(getButton().queryByText(/continue with google/i)).not.toBeNull();
    });
  });
});
