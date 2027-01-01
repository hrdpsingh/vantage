import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, screen } from "@testing-library/react";
import { renderAt } from "../utilities/Render";

beforeEach(async () => {
  await renderAt("/authentication");
});

afterEach(cleanup);

describe("OAuth", () => {
  test("sign in to continue message", () => {
    expect(screen.queryByText(/sign in to continue/i)).not.toBeNull();
  });

  test("continue with Google button", () => {
    expect(
      screen.queryByRole("link", { name: /continue with google/i }),
    ).not.toBeNull();
  });
});
