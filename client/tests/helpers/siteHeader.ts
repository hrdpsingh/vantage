import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

import { expectVisibleLink } from "./dom";
import { waitForPathname } from "./navigation";

export function getSiteHeader(): HTMLElement {
  const topLevelBanners = screen
    .queryAllByRole("banner")
    .filter((banner) => banner.closest("main, section, article, aside, nav") === null);

  expect(topLevelBanners).toHaveLength(1);

  return topLevelBanners[0]!;
}

export function expectSiteHeader() {
  const header = getSiteHeader();
  expect(header).toBeVisible();

  const homeLink = within(header).getByRole("link", { name: /vantage/i });
  expectVisibleLink(homeLink, "/");

  return { header, homeLink };
}

export async function expectNavigationHome(
  user: UserEvent,
  homeLink: HTMLElement,
  getPathname: () => string,
) {
  await user.click(homeLink);

  await waitForPathname(getPathname, "/");
  expect(screen.getByRole("textbox", { name: /owner/i })).toBeVisible();
}
