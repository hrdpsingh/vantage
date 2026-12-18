import type { components } from "../../src/types/api";

export type RepositoryCommitFrequency = components["schemas"]["RepositoryCommitFrequency"];
export type RepositoryCommitFrequencyDay = RepositoryCommitFrequency["days"][number];
export type CommitFrequencyDayName = RepositoryCommitFrequencyDay["day"];

export const COMMIT_FREQUENCY_DAYS: readonly CommitFrequencyDayName[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export function createHourlyCounts(countsByHour: Partial<Record<number, number>> = {}): number[] {
  return Array.from({ length: 24 }, (_, hour) => countsByHour[hour] ?? 0);
}

export function createCommitFrequencyDays(
  hoursByDay: Partial<Record<CommitFrequencyDayName, number[]>> = {},
): RepositoryCommitFrequency["days"] {
  return COMMIT_FREQUENCY_DAYS.map((day) => ({
    day,
    hours: hoursByDay[day] ? [...hoursByDay[day]] : createHourlyCounts(),
  }));
}

const defaultDays = createCommitFrequencyDays({
  sunday: createHourlyCounts({ 10: 3, 15: 6, 21: 9 }),
  monday: createHourlyCounts({ 2: 4, 4: 8, 20: 12 }),
  tuesday: createHourlyCounts({ 8: 5, 13: 10, 18: 5 }),
  wednesday: createHourlyCounts({ 1: 10, 9: 5, 14: 2, 22: 8 }),
  thursday: createHourlyCounts({ 7: 2, 11: 6, 16: 4 }),
  friday: createHourlyCounts({ 9: 3, 15: 9, 21: 6 }),
  saturday: createHourlyCounts({ 11: 4, 17: 8 }),
});

function sumCommits(days: RepositoryCommitFrequency["days"]): number {
  return days.reduce(
    (total, dayEntry) => total + dayEntry.hours.reduce((daySum, count) => daySum + count, 0),
    0,
  );
}

export const repositoryCommitFrequencyFixture = {
  totalCommits: sumCommits(defaultDays),
  days: defaultDays,
} satisfies RepositoryCommitFrequency;

export function createRepositoryCommitFrequency(
  overrides: Partial<RepositoryCommitFrequency> = {},
): RepositoryCommitFrequency {
  const days = overrides.days ?? repositoryCommitFrequencyFixture.days;
  const totalCommits = overrides.totalCommits ?? sumCommits(days);

  return {
    ...repositoryCommitFrequencyFixture,
    ...overrides,
    days,
    totalCommits,
  };
}
