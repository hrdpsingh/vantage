import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "../../src/pages/Home";

describe("Home page", () => {
  it("displays owner and repository fields and a submit button", () => {
    render(<Home />);

    expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
    expect(screen.getByRole("textbox", { name: /repository/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /submit/i })).toBeVisible();
  });
});
