import {
  DAYS_OF_WEEK,
  type DailyCommitFrequency,
  HOURS_PER_DAY,
  type RepositoryCommitActivity,
  type RepositoryCommitFrequency,
} from "../../src/models/repository.ts";
import { MILLISECONDS_PER_SECOND, unixSecondsToIsoString } from "../../src/utilities/time.ts";

type GitHubPunchCardEntry = [number, number, number];

const DEFAULT_PUNCH_CARD_COUNTS: GitHubPunchCardEntry[] = [
  [0, 9, 2],
  [1, 14, 5],
  [3, 10, 3],
  [5, 17, 4],
  [6, 23, 1],
];

export function toUnixSeconds(timestampMs: number): number {
  return timestampMs / MILLISECONDS_PER_SECOND;
}

export function createGitHubRepositoryPunchCardFixture(
  entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): GitHubPunchCardEntry[] {
  const counts = new Map<string, number>();

  for (const [day, hour, commits] of entries) {
    counts.set(`${day}:${hour}`, commits);
  }

  const punchCard: GitHubPunchCardEntry[] = [];

  for (let day = 0; day < DAYS_OF_WEEK.length; day += 1) {
    for (let hour = 0; hour < HOURS_PER_DAY; hour += 1) {
      punchCard.push([day, hour, counts.get(`${day}:${hour}`) ?? 0]);
    }
  }

  return punchCard;
}

export function createRepositoryCommitFrequencyFixture(
  entries: GitHubPunchCardEntry[] = DEFAULT_PUNCH_CARD_COUNTS,
): RepositoryCommitFrequency {
  const days: DailyCommitFrequency[] = DAYS_OF_WEEK.map((day) => ({
    day,
    hours: Array.from({ length: HOURS_PER_DAY }, () => 0),
  }));

  let totalCommits = 0;

  for (const [day, hour, commits] of entries) {
    const dayBucket = days[day];
    if (dayBucket && hour >= 0 && hour < HOURS_PER_DAY) {
      dayBucket.hours[hour] = commits;
      totalCommits += commits;
    }
  }

  return {
    totalCommits,
    days,
  };
}

interface GitHubCommitActivityEntryFixture {
  days: number[];
  total: number;
  week: number;
}

const WEEKS_PER_YEAR = 52;
const SECONDS_PER_WEEK = 7 * 24 * 60 * 60;
const FIRST_COMMIT_ACTIVITY_WEEK = toUnixSeconds(Date.UTC(2025, 11, 21));

const DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX: Record<number, number[]> = {
  0: [1, 0, 2, 0, 0, 0, 0],
  12: [0, 3, 1, 2, 1, 0, 0],
  25: [0, 0, 4, 2, 3, 1, 0],
  51: [2, 1, 0, 3, 2, 1, 0],
};

export function createGitHubRepositoryCommitActivityFixture(): GitHubCommitActivityEntryFixture[] {
  return Array.from({ length: WEEKS_PER_YEAR }, (_, index) => {
    const days = DEFAULT_COMMIT_ACTIVITY_BY_WEEK_INDEX[index] ?? [0, 0, 0, 0, 0, 0, 0];
    const total = days.reduce((sum, count) => sum + count, 0);

    return {
      days: [...days],
      total,
      week: FIRST_COMMIT_ACTIVITY_WEEK + index * SECONDS_PER_WEEK,
    };
  });
}

export function createRepositoryCommitActivityFixture(
  entries: GitHubCommitActivityEntryFixture[] = createGitHubRepositoryCommitActivityFixture(),
): RepositoryCommitActivity {
  const weeks = entries.map((entry) => ({
    week: unixSecondsToIsoString(entry.week),
    commits: entry.total,
  }));
  const totalCommits = weeks.reduce((sum, entry) => sum + entry.commits, 0);

  return {
    totalCommits,
    weeks,
  };
}
