import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import {
  COMMIT_FREQUENCY_DAYS,
  type CommitFrequencyDayName,
  createCommitFrequencyDays,
  createHourlyCounts,
  createRepositoryCommitFrequency,
  repositoryCommitFrequencyFixture,
} from "../fixtures/repositoryCommitFrequency";
import { expectBarChartMatchesValues, getBarChart } from "../helpers/barChart";
import { findDashboardSection, findTitledSection, openDashboard } from "../helpers/dashboard";
import { expectDisjointElements, expectElementBefore } from "../helpers/dom";

function parseDayName(text: string | null | undefined): CommitFrequencyDayName | null {
  const normalized = (text ?? "").trim().toLowerCase();

  return (
    COMMIT_FREQUENCY_DAYS.find((day) => new RegExp(`\\b${day}\\b`, "i").test(normalized)) ?? null
  );
}

function parseOptionDayName(option: HTMLElement): CommitFrequencyDayName | null {
  return parseDayName(option.textContent) ?? parseDayName(option.getAttribute("value"));
}

function getSelectedDayName(dayDropdown: HTMLElement): CommitFrequencyDayName | null {
  if (dayDropdown instanceof HTMLSelectElement) {
    const selectedOption = dayDropdown.selectedOptions[0];
    return (
      (selectedOption ? parseOptionDayName(selectedOption) : null) ??
      parseDayName(dayDropdown.value)
    );
  }

  return parseDayName(dayDropdown.textContent);
}

async function getAvailableDayOptions(
  user: UserEvent,
  dayDropdown: HTMLElement,
): Promise<CommitFrequencyDayName[]> {
  if (dayDropdown instanceof HTMLSelectElement) {
    return within(dayDropdown)
      .getAllByRole("option")
      .map(parseOptionDayName)
      .filter((day): day is CommitFrequencyDayName => day !== null);
  }

  await user.click(dayDropdown);
  const options = await screen.findAllByRole("option");
  const days = options
    .map((option) => parseDayName(option.textContent))
    .filter((day): day is CommitFrequencyDayName => day !== null);
  await user.keyboard("{Escape}");

  return days;
}

async function selectDayOption(
  user: UserEvent,
  dayDropdown: HTMLElement,
  day: CommitFrequencyDayName,
) {
  if (dayDropdown instanceof HTMLSelectElement) {
    const targetOption = within(dayDropdown)
      .getAllByRole("option")
      .find((option) => parseOptionDayName(option) === day);

    expect(targetOption).toBeDefined();
    await user.selectOptions(dayDropdown, targetOption!);
    return;
  }

  await user.click(dayDropdown);
  const option = await screen.findByRole("option", { name: new RegExp(`\\b${day}\\b`, "i") });
  await user.click(option);
}

async function selectDayAndExpectBarChart(
  user: UserEvent,
  section: HTMLElement,
  dayDropdown: HTMLElement,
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

describe("Dashboard page - hourly commits", () => {
  it("displays hourly commits with a day selector dropdown and a bar chart after submitting a valid owner and repository", async () => {
    const commitFrequency = repositoryCommitFrequencyFixture;

    const { user } = await openDashboard({ commitFrequency });

    const overviewSection = await findDashboardSection(/overview/i);
    const healthSection = await findDashboardSection(/health/i);
    const contributorsSection = await findDashboardSection(/contributors/i);
    const languagesSection = await findDashboardSection(/languages/i);
    const hourlyCommitsSection = await findTitledSection(/hourly commits/i);

    expectDisjointElements(hourlyCommitsSection, [
      overviewSection,
      healthSection,
      contributorsSection,
      languagesSection,
    ]);
    expectElementBefore(overviewSection, hourlyCommitsSection);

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

    const commitFrequency = createRepositoryCommitFrequency({
      days: createCommitFrequencyDays({
        sunday: createHourlyCounts({ 10: 5 }),
        monday: mondayHours,
        tuesday: createHourlyCounts({ 12: 4 }),
        wednesday: wednesdayHours,
        thursday: createHourlyCounts({ 14: 3 }),
        friday: fridayHours,
        saturday: createHourlyCounts({ 16: 6 }),
      }),
    });

    const { user } = await openDashboard({ commitFrequency });

    const hourlyCommitsSection = await findDashboardSection(/hourly commits/i);
    const dayDropdown = within(hourlyCommitsSection).getByRole("combobox", { name: /day/i });

    await selectDayAndExpectBarChart(
      user,
      hourlyCommitsSection,
      dayDropdown,
      "wednesday",
      wednesdayHours,
    );

    await selectDayAndExpectBarChart(
      user,
      hourlyCommitsSection,
      dayDropdown,
      "monday",
      mondayHours,
      (barChart) => {
        const [barAt2, barAt4, barAt20] = barChart!.bars;

        expect(barAt20!.axisPosition - barAt4!.axisPosition).toBeGreaterThan(
          (barAt4!.axisPosition - barAt2!.axisPosition) * 3,
        );
      },
    );

    await selectDayAndExpectBarChart(
      user,
      hourlyCommitsSection,
      dayDropdown,
      "friday",
      fridayHours,
    );
  });

  it("handles selecting a day with no commits when other days have commits", async () => {
    const sundayHours = createHourlyCounts();
    const mondayHours = createHourlyCounts({ 9: 4, 15: 12 });

    const commitFrequency = createRepositoryCommitFrequency({
      days: createCommitFrequencyDays({
        sunday: sundayHours,
        monday: mondayHours,
      }),
    });

    const { user } = await openDashboard({ commitFrequency });

    const hourlyCommitsSection = await findDashboardSection(/hourly commits/i);
    const dayDropdown = within(hourlyCommitsSection).getByRole("combobox", { name: /day/i });

    await selectDayAndExpectBarChart(
      user,
      hourlyCommitsSection,
      dayDropdown,
      "sunday",
      sundayHours,
    );
    expect(dayDropdown).toBeVisible();

    await selectDayAndExpectBarChart(
      user,
      hourlyCommitsSection,
      dayDropdown,
      "monday",
      mondayHours,
    );
  });

  it("displays an empty state without a bar chart when the repository has no commits", async () => {
    await openDashboard({
      commitFrequency: createRepositoryCommitFrequency({
        totalCommits: 0,
        days: createCommitFrequencyDays(),
      }),
    });

    const hourlyCommitsSection = await findTitledSection(/hourly commits/i);

    expect(within(hourlyCommitsSection).getByText(/no (?:hourly )?commits?/i)).toBeVisible();
    expect(getBarChart(hourlyCommitsSection)).toBeNull();
  });
});
