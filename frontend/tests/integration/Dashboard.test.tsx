import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import { dashboard, mockApi } from "../utilities/api-mock";
import { renderAt } from "../utilities/Render";

beforeEach(async () => {
  mockApi();
  await renderAt("/octocat/hello-world");
});

afterEach(() => {
  cleanup();
  mock.restore();
});

async function findSection(name: RegExp) {
  return within(await screen.findByRole("region", { name }));
}

describe("dashboard page", () => {
  describe("display", () => {
    test("overview", async () => {
      const section = await findSection(/overview/i);

      for (const text of [
        "octocat/hello-world",
        "My first repository",
        "80",
        "9",
        "2",
        "TypeScript",
        "2026-01-15",
      ]) {
        expect(section.queryByText(text)).not.toBeNull();
      }
    });

    test("health check", async () => {
      const section = await findSection(/health/i);
      const items = section
        .getAllByRole("listitem")
        .map((item) => item.textContent);

      expect(section.queryByText("66%")).not.toBeNull();
      expect(items).toEqual([
        expect.stringMatching(/readme.*present/i) as string,
        expect.stringMatching(/license.*present/i) as string,
        expect.stringMatching(/contributing.*missing/i) as string,
      ]);
    });

    test("contributors", async () => {
      const section = await findSection(/contributors/i);
      const items = section.getAllByRole("listitem");

      expect(items).toHaveLength(dashboard.contributors.length);

      for (const [index, contributor] of dashboard.contributors.entries()) {
        const item = within(items[index]);
        const link = item.getByRole("link", {
          name: new RegExp(contributor.username),
        });

        expect(link.getAttribute("href")).toBe(contributor.profileUrl);
        expect(
          item.queryByText(new RegExp(`\\b${contributor.contributions}\\b`)),
        ).not.toBeNull();
      }
    });

    test.todo("language breakdown with pie chart");
    test.todo("past year commits with spline chart");
    test.todo("hour wise commits with bar chart and day dropdown");
  });
});
