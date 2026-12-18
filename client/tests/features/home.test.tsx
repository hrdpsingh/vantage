import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { mockRepositoryApi } from "../helpers/msw";
import { submitRepositoryForm } from "../helpers/navigation";
import { renderApp } from "../helpers/renderApp";

describe("Home page", () => {
  it("displays owner and repository fields and a submit button", () => {
    renderApp(["/"]);

    expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
    expect(screen.getByRole("textbox", { name: /repository/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /submit/i })).toBeVisible();
  });

  it("navigates to the dashboard page after validating a valid owner and repository", async () => {
    const onValidateRepository = vi.fn();

    mockRepositoryApi({ onOverviewRequest: onValidateRepository });

    const { getPathname, user } = renderApp(["/"]);

    await submitRepositoryForm(user, "octocat", "hello-world");

    await waitFor(() => {
      expect(getPathname()).toBe("/dashboard/octocat/hello-world");
    });
    expect(onValidateRepository).toHaveBeenCalled();
  });
});
