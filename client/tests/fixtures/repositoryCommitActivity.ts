import type { components } from "../../src/types/api";

export type RepositoryCommitActivity = components["schemas"]["RepositoryCommitActivity"];
export type WeeklyCommitActivity = RepositoryCommitActivity["weeks"][number];

export const WEEKS_PER_YEAR = 52;

const MILLISECONDS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;
const FIRST_WEEK_TIMESTAMP_MS = Date.UTC(2025, 11, 21);

type WeeklyCountsInput = readonly number[] | Partial<Record<number, number>>;

export function createCommitActivityWeeks(
  counts: WeeklyCountsInput = {},
  weekCount = Array.isArray(counts) ? counts.length : WEEKS_PER_YEAR,
): WeeklyCommitActivity[] {
  return Array.from({ length: weekCount }, (_, index) => ({
    week: new Date(FIRST_WEEK_TIMESTAMP_MS + index * MILLISECONDS_PER_WEEK).toISOString(),
    commits: counts[index] ?? 0,
  }));
}

const defaultWeeks = createCommitActivityWeeks({
  0: 3,
  2: 6,
  5: 12,
  8: 4,
  12: 9,
  16: 18,
  20: 5,
  25: 14,
  30: 2,
  34: 11,
  39: 16,
  44: 7,
  48: 20,
  51: 10,
});

function sumWeeklyCommits(weeks: RepositoryCommitActivity["weeks"]): number {
  return weeks.reduce((total, entry) => total + entry.commits, 0);
}

export const repositoryCommitActivityFixture = {
  totalCommits: sumWeeklyCommits(defaultWeeks),
  weeks: defaultWeeks,
} satisfies RepositoryCommitActivity;

export function createRepositoryCommitActivity(
  overrides: Partial<RepositoryCommitActivity> = {},
): RepositoryCommitActivity {
  const weeks = overrides.weeks ?? repositoryCommitActivityFixture.weeks;

  return {
    ...repositoryCommitActivityFixture,
    ...overrides,
    weeks,
    totalCommits: overrides.totalCommits ?? sumWeeklyCommits(weeks),
  };
}
