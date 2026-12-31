import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { dashboard } from "../fixtures/api-responses";
import { mockApi } from "../utilities/api-mock";
import { readChart } from "../utilities/chart";
import { mockLayout } from "../utilities/layout-mock";
import { renderAt } from "../utilities/Render";

// GitHub numbers days from Sunday.
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

beforeEach(async () => {
  mockApi();
  mockLayout();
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

    test("language breakdown with donut chart", async () => {
      const section = await findSection(/language/i);
      const points = await readChart(section, dashboard.languages.length);

      expect(points).toEqual(
        dashboard.languages.map(
          ({ name, percentage }) =>
            expect.stringMatching(
              new RegExp(`${name}.*\\b${percentage}\\b`),
            ) as string,
        ),
      );
    });

    test("past year commits with spline chart", async () => {
      const section = await findSection(/past year/i);
      const points = await readChart(section, dashboard.weeklyCommits.length);

      expect(points).toEqual(
        dashboard.weeklyCommits.map(
          ({ weekStart, commits }) =>
            expect.stringMatching(
              new RegExp(`${weekStart}.*${commits}`),
            ) as string,
        ),
      );
    });

    test("hour wise commits with bar chart and day dropdown", async () => {
      for (const [day, name] of DAYS.entries()) {
        // A chart remembers its last read point, so each day needs a new one.
        cleanup();
        await renderAt("/octocat/hello-world");

        const section = await findSection(/hour/i);
        const dropdown = section.getByRole("combobox", { name: /day/i });
        const hours = dashboard.hourlyCommits[day];

        await userEvent.selectOptions(dropdown, name);
        const points = await readChart(section, hours.length);

        expect(points, name).toEqual(
          hours.map(
            (commits) => expect.stringContaining(String(commits)) as string,
          ),
        );
      }
    });
  });
});
