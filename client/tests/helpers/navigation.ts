import { screen, waitFor } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";

export function getDashboardPath(
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
): string {
  return `/dashboard/${owner}/${repository}`;
}

export async function waitForPathname(getPathname: () => string, expectedPathname: string) {
  await waitFor(() => {
    expect(getPathname()).toBe(expectedPathname);
  });
}

export async function submitRepositoryForm(
  user: UserEvent,
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
) {
  await user.type(screen.getByRole("textbox", { name: /owner/i }), owner);
  await user.type(screen.getByRole("textbox", { name: /repository/i }), repository);
  await user.click(screen.getByRole("button", { name: /submit/i }));
}

export async function navigateToDashboard(
  user: UserEvent,
  getPathname: () => string,
  owner = repositoryOverviewFixture.owner,
  repository = repositoryOverviewFixture.name,
) {
  await submitRepositoryForm(user, owner, repository);
  await waitForPathname(getPathname, getDashboardPath(owner, repository));
}
