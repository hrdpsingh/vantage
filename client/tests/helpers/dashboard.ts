import { screen, within } from "@testing-library/react";
import { expect } from "vitest";

import { mockRepositoryApi, type MockRepositoryApiOptions } from "./msw";
import { openRepositoryDashboard } from "./navigation";

export async function openDashboard(options?: MockRepositoryApiOptions) {
  mockRepositoryApi(options);
  return openRepositoryDashboard();
}

export async function findDashboardSection(name: RegExp): Promise<HTMLElement> {
  return screen.findByRole("region", { name });
}

export async function findTitledSection(name: RegExp): Promise<HTMLElement> {
  const section = await findDashboardSection(name);

  expect(section).toBeVisible();
  expect(within(section).getByRole("heading", { name })).toBeVisible();

  return section;
}
