import { screen, waitFor } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { renderApp } from "./renderApp";

export async function submitRepositoryForm(
  user: UserEvent,
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
) {
  await user.type(screen.getByRole("textbox", { name: /owner/i }), owner);
  await user.type(screen.getByRole("textbox", { name: /repository/i }), repository);
  await user.click(screen.getByRole("button", { name: /submit/i }));
}

export async function openRepositoryDashboard(
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
) {
  const result = renderApp(["/"]);

  await submitRepositoryForm(result.user, owner, repository);

  await waitFor(() => {
    expect(result.getPathname()).toBe(`/dashboard/${owner}/${repository}`);
  });

  return result;
}
