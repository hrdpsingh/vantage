import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

import {
  COMMIT_FREQUENCY_DAYS,
  type CommitFrequencyDayName,
} from "../fixtures/repositoryCommitFrequency";

const DAY_NAME_PATTERNS = new Map(
  COMMIT_FREQUENCY_DAYS.map((day) => [day, new RegExp(`\\b${day}\\b`, "i")]),
);

function parseDayName(text: string | null | undefined): CommitFrequencyDayName | null {
  return text
    ? (COMMIT_FREQUENCY_DAYS.find((day) => DAY_NAME_PATTERNS.get(day)!.test(text)) ?? null)
    : null;
}

function parseOptionDayName(option: HTMLElement): CommitFrequencyDayName | null {
  return parseDayName(option.textContent) ?? parseDayName(option.getAttribute("value"));
}

export function getSelectedDayName(dropdown: HTMLElement): CommitFrequencyDayName | null {
  if (dropdown instanceof HTMLSelectElement) {
    const selectedOption = dropdown.selectedOptions[0];
    return (
      (selectedOption ? parseOptionDayName(selectedOption) : null) ?? parseDayName(dropdown.value)
    );
  }

  return parseDayName(dropdown.textContent);
}

export async function getAvailableDayOptions(
  user: UserEvent,
  dropdown: HTMLElement,
): Promise<CommitFrequencyDayName[]> {
  if (dropdown instanceof HTMLSelectElement) {
    return within(dropdown)
      .getAllByRole("option")
      .map(parseOptionDayName)
      .filter((day): day is CommitFrequencyDayName => day !== null);
  }

  await user.click(dropdown);
  const options = await screen.findAllByRole("option");
  const days = options
    .map(parseOptionDayName)
    .filter((day): day is CommitFrequencyDayName => day !== null);
  await user.keyboard("{Escape}");

  return days;
}

export async function selectDayOption(
  user: UserEvent,
  dropdown: HTMLElement,
  day: CommitFrequencyDayName,
) {
  if (dropdown instanceof HTMLSelectElement) {
    const targetOption = within(dropdown)
      .getAllByRole("option")
      .find((option) => parseOptionDayName(option) === day);

    expect(targetOption).toBeDefined();
    await user.selectOptions(dropdown, targetOption!);
    return;
  }

  await user.click(dropdown);
  const option = await screen.findByRole("option", { name: DAY_NAME_PATTERNS.get(day)! });
  await user.click(option);
}
