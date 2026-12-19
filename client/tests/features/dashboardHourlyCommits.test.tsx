import { waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  COMMIT_FREQUENCY_DAYS,
  type CommitFrequencyDayName,
  createCommitFrequencyDays,
  createHourlyCounts,
  createRepositoryCommitFrequency,
  type RepositoryCommitFrequency,
  repositoryCommitFrequencyFixture,
} from "../fixtures/repositoryCommitFrequency";
import { expectBarChartMatchesValues, getBarChart } from "../helpers/barChart";
import {
  findDashboardSection,
  findDashboardSections,
  findTitledSection,
  openDashboard,
} from "../helpers/dashboard";
import {
  getAvailableDayOptions,
  getSelectedDayName,
  selectDayOption,
} from "../helpers/dayDropdown";
import { expectDisjointElements, expectElementBefore } from "../helpers/dom";
import scenarios from "../scenarios.json" with { type: "json" };

async function openHourlyCommits(commitFrequency: RepositoryCommitFrequency) {
  const { user } = await openDashboard({ commitFrequency });
  const section = await findDashboardSection(/hourly commits/i);
  const dayDropdown = within(section).getByRole("combobox", { name: /day/i });

  async function selectDay(
    day: CommitFrequencyDayName,
    hours: readonly number[],
    assertChart?: (barChart: ReturnType<typeof expectBarChartMatchesValues>) => void,
  ) {
    await selectDayOption(user, dayDropdown, day);
    expect(getSelectedDayName(dayDropdown)).toBe(day);

    await waitFor(() => {
      const barChart = expectBarChartMatchesValues(section, hours);
      assertChart?.(barChart);
    });
  }

  return { section, dayDropdown, selectDay };
}

describe(scenarios["8"], () => {
  it("displays hourly commits with a day selector dropdown and a bar chart after submitting a valid owner and repository", async () => {
    const commitFrequency = repositoryCommitFrequencyFixture;

    const { user } = await openDashboard({ commitFrequency });

    const otherSections = await findDashboardSections([
      /overview/i,
      /health/i,
      /contributors/i,
      /languages/i,
    ]);
    const hourlyCommitsSection = await findTitledSection(/hourly commits/i);

    expectDisjointElements(hourlyCommitsSection, otherSections);
    expectElementBefore(otherSections[0]!, hourlyCommitsSection);

    const dayDropdown = within(hourlyCommitsSection).getByRole("combobox", { name: /day/i });
    expect(dayDropdown).toBeVisible();

    const initialDay = getSelectedDayName(dayDropdown);
    expect(initialDay).not.toBeNull();

    const initialDayData = commitFrequency.days.find((entry) => entry.day === initialDay);
    expect(initialDayData).toBeDefined();

    await waitFor(() => {
      expectBarChartMatchesValues(hourlyCommitsSection, initialDayData!.hours);
    });

    const availableDays = await getAvailableDayOptions(user, dayDropdown);

    for (const day of COMMIT_FREQUENCY_DAYS) {
      expect(availableDays).toContain(day);
    }
  });

  it("updates the hourly commits bar chart when selecting different days from the dropdown", async () => {
    const mondayHours = createHourlyCounts({ 2: 4, 4: 8, 20: 12 });
    const wednesdayHours = createHourlyCounts({ 1: 10, 9: 5, 14: 2, 22: 8 });
    const fridayHours = createHourlyCounts({ 9: 3, 15: 9, 21: 6 });

    const { selectDay } = await openHourlyCommits(
      createRepositoryCommitFrequency({
        days: createCommitFrequencyDays({
          sunday: { 10: 5 },
          monday: mondayHours,
          tuesday: { 12: 4 },
          wednesday: wednesdayHours,
          thursday: { 14: 3 },
          friday: fridayHours,
          saturday: { 16: 6 },
        }),
      }),
    );

    await selectDay("wednesday", wednesdayHours);
    await selectDay("monday", mondayHours, (barChart) => {
      const [barAt2, barAt4, barAt20] = barChart!.bars;

      expect(barAt20!.axisPosition - barAt4!.axisPosition).toBeGreaterThan(
        (barAt4!.axisPosition - barAt2!.axisPosition) * 3,
      );
    });
    await selectDay("friday", fridayHours);
  });

  it("handles selecting a day with no commits when other days have commits", async () => {
    const sundayHours = createHourlyCounts();
    const mondayHours = createHourlyCounts({ 9: 4, 15: 12 });

    const { dayDropdown, selectDay } = await openHourlyCommits(
      createRepositoryCommitFrequency({
        days: createCommitFrequencyDays({
          sunday: sundayHours,
          monday: mondayHours,
        }),
      }),
    );

    await selectDay("sunday", sundayHours);
    expect(dayDropdown).toBeVisible();
    await selectDay("monday", mondayHours);
  });

  it("displays an empty state without a bar chart when the repository has no commits", async () => {
    await openDashboard({
      commitFrequency: createRepositoryCommitFrequency({
        days: createCommitFrequencyDays(),
      }),
    });

    const hourlyCommitsSection = await findTitledSection(/hourly commits/i);

    expect(within(hourlyCommitsSection).getByText(/no (?:hourly )?commits?/i)).toBeVisible();
    expect(getBarChart(hourlyCommitsSection)).toBeNull();
  });
});
