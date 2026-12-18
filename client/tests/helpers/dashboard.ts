import { screen, within } from "@testing-library/react";
import { expect } from "vitest";

import { mockRepositoryApi, type MockRepositoryApiOptions } from "./msw";
import { navigateToDashboard } from "./navigation";
import { renderApp } from "./renderApp";

export async function openDashboard(options?: MockRepositoryApiOptions) {
  mockRepositoryApi(options);
  const result = renderApp();

  await navigateToDashboard(result.user, result.getPathname, options?.owner, options?.repository);

  return result;
}

export async function findDashboardSection(name: RegExp): Promise<HTMLElement> {
  return screen.findByRole("region", { name });
}

export function findDashboardSections(names: readonly RegExp[]): Promise<HTMLElement[]> {
  return Promise.all(names.map(findDashboardSection));
}

export async function findTitledSection(name: RegExp): Promise<HTMLElement> {
  const section = await findDashboardSection(name);

  expect(section).toBeVisible();
  expect(within(section).getByRole("heading", { name })).toBeVisible();

  return section;
}
