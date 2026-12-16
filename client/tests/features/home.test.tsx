import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { server } from "../helpers/msw";
import { renderApp } from "../helpers/renderApp";

describe("Home page", () => {
  it("displays owner and repository fields and a submit button", () => {
    renderApp(["/"]);

    expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
    expect(screen.getByRole("textbox", { name: /repository/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /submit/i })).toBeVisible();
  });

  it("navigates to the dashboard page after validating a valid owner and repository", async () => {
    const user = userEvent.setup();
    const onValidateRepository = vi.fn();

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        onValidateRepository();
        return HttpResponse.json(repositoryOverviewFixture);
      }),
    );

    const { getPathname } = renderApp(["/"]);

    await user.type(screen.getByRole("textbox", { name: /owner/i }), "octocat");
    await user.type(screen.getByRole("textbox", { name: /repository/i }), "hello-world");
    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(await screen.findByRole("heading", { name: /dashboard/i })).toBeVisible();
    expect(getPathname()).toBe("/dashboard/octocat/hello-world");
    expect(onValidateRepository).toHaveBeenCalled();
  });
});
