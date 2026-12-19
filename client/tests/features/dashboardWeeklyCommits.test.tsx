import { waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createCommitActivityWeeks,
  createRepositoryCommitActivity,
  repositoryCommitActivityFixture,
} from "../fixtures/repositoryCommitActivity";
import { findDashboardSections, findTitledSection, openDashboard } from "../helpers/dashboard";
import { expectDisjointElements, expectElementBefore } from "../helpers/dom";
import { expectCurvedLineChartMatchesValues, getLineChart } from "../helpers/lineChart";
import scenarios from "../scenarios.json" with { type: "json" };

const WEEKLY_COMMITS_SECTION_PATTERN = /weekly commits?|commit activity/i;
const EMPTY_WEEKLY_COMMITS_PATTERN = /no (?:(?:weekly )?commits?|commit activity)/i;

describe(scenarios["9"], () => {
  it("displays weekly commits over the past year with a curved line chart after submitting a valid owner and repository", async () => {
    const commitActivity = repositoryCommitActivityFixture;

    await openDashboard({ commitActivity });

    const otherSections = await findDashboardSections([
      /overview/i,
      /health/i,
      /contributors/i,
      /languages/i,
      /hourly commits/i,
    ]);
    const weeklyCommitsSection = await findTitledSection(WEEKLY_COMMITS_SECTION_PATTERN);

    expectDisjointElements(weeklyCommitsSection, otherSections);
    expectElementBefore(otherSections[0]!, weeklyCommitsSection);

    const expectedCounts = commitActivity.weeks.map((entry) => entry.commits);

    await waitFor(() => {
      expectCurvedLineChartMatchesValues(weeklyCommitsSection, expectedCounts);
    });
  });

  it("reflects weekly commit peaks, valleys, and zero-commit weeks accurately across the past year", async () => {
    const weeks = createCommitActivityWeeks({
      4: 24,
      14: 0,
      24: 6,
      36: 12,
      49: 18,
    });
    const commitActivity = createRepositoryCommitActivity({ weeks });

    await openDashboard({ commitActivity });

    const weeklyCommitsSection = await findTitledSection(WEEKLY_COMMITS_SECTION_PATTERN);
    const expectedCounts = weeks.map((entry) => entry.commits);

    await waitFor(() => {
      const lineChart = expectCurvedLineChartMatchesValues(weeklyCommitsSection, expectedCounts);
      const pointAt4 = lineChart.points[4]!;
      const pointAt14 = lineChart.points[14]!;
      const pointAt24 = lineChart.points[24]!;
      const pointAt36 = lineChart.points[36]!;
      const pointAt49 = lineChart.points[49]!;

      expect(pointAt4.y).toBeLessThan(pointAt49.y);
      expect(pointAt49.y).toBeLessThan(pointAt36.y);
      expect(pointAt36.y).toBeLessThan(pointAt24.y);
      expect(pointAt24.y).toBeLessThan(pointAt14.y);

      expect(pointAt49.x - pointAt4.x).toBeGreaterThan((pointAt14.x - pointAt4.x) * 3);
    });
  });

  it("displays a curved line chart when fewer than 52 weeks of commit activity are returned", async () => {
    const weeks = createCommitActivityWeeks([4, 12, 6, 16, 8, 20, 10, 14]);
    const commitActivity = createRepositoryCommitActivity({ weeks });

    await openDashboard({ commitActivity });

    const weeklyCommitsSection = await findTitledSection(WEEKLY_COMMITS_SECTION_PATTERN);
    const expectedCounts = weeks.map((entry) => entry.commits);

    await waitFor(() => {
      expectCurvedLineChartMatchesValues(weeklyCommitsSection, expectedCounts);
    });
  });

  it("displays an empty state without a line chart when the repository has no commit activity", async () => {
    await openDashboard({
      commitActivity: createRepositoryCommitActivity({ weeks: [] }),
    });

    const weeklyCommitsSection = await findTitledSection(WEEKLY_COMMITS_SECTION_PATTERN);

    expect(within(weeklyCommitsSection).getByText(EMPTY_WEEKLY_COMMITS_PATTERN)).toBeVisible();
    expect(getLineChart(weeklyCommitsSection)).toBeNull();
  });

  it("displays an empty state without a line chart when every week in the past year has zero commits", async () => {
    await openDashboard({
      commitActivity: createRepositoryCommitActivity({
        weeks: createCommitActivityWeeks(),
      }),
    });

    const weeklyCommitsSection = await findTitledSection(WEEKLY_COMMITS_SECTION_PATTERN);

    expect(within(weeklyCommitsSection).getByText(EMPTY_WEEKLY_COMMITS_PATTERN)).toBeVisible();
    expect(getLineChart(weeklyCommitsSection)).toBeNull();
  });
});
