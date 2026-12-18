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
import {
  createRepositoryContributors,
  type RepositoryContributor,
  repositoryContributorsFixture,
} from "../fixtures/repositoryContributors";
import { createRepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import {
  createRepositoryLanguages,
  repositoryLanguagesFixture,
} from "../fixtures/repositoryLanguages";
import {
  createRepositoryOverview,
  repositoryOverviewFixture,
} from "../fixtures/repositoryOverview";
import {
  expectBarChartMatchesHours,
  expectDonutChart,
  getBarChart,
  getDonutChart,
} from "../helpers/charts";
import {
  expectDisjointElements,
  expectElementBefore,
  expectElementsInOrder,
  expectVisibleText,
  findListItem,
} from "../helpers/dom";
import { mockRepositoryApi, type MockRepositoryApiOptions } from "../helpers/msw";
import { openRepositoryDashboard } from "../helpers/navigation";

type HealthCheckLinkExpectation =
  | { href: string; hasLink?: never }
  | { href?: never; hasLink: false }
  | { href?: never; hasLink?: never };

type PresentHealthCheckOptions = HealthCheckLinkExpectation & {
  details?: Array<string | RegExp>;
};

async function openDashboardWith(options?: MockRepositoryApiOptions) {
  mockRepositoryApi(options);
  return openRepositoryDashboard();
}

async function findTitledSection(name: RegExp): Promise<HTMLElement> {
  const section = await screen.findByRole("region", { name });

  expect(section).toBeVisible();
  expect(within(section).getByRole("heading", { name })).toBeVisible();

  return section;
}

function expectPresentHealthCheck(
  healthSection: HTMLElement,
  label: RegExp,
  options: PresentHealthCheckOptions = {},
) {
  const item = findListItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bpresent\b/i)).toBeVisible();

  for (const detail of options.details ?? []) {
    expect(queries.getByText(detail)).toBeVisible();
  }

  if (options.hasLink === false) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else if (options.href !== undefined) {
    const link = queries.getByRole("link");
    expect(link).toBeVisible();
    expect(link).toHaveAttribute("href", options.href);
  }
}

function expectMissingHealthCheck(healthSection: HTMLElement, label: RegExp) {
  const item = findListItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bmissing\b/i)).toBeVisible();
  expect(queries.queryByRole("link")).not.toBeInTheDocument();
}

function expectContributorDetails(
  contributorsSection: HTMLElement,
  contributor: RepositoryContributor,
): HTMLElement {
  const item = findListItem(contributorsSection, contributor.username);
  const queries = within(item);

  expect(queries.getByText(new RegExp(contributor.username))).toBeVisible();
  expect(queries.getByText(new RegExp(`\\b${contributor.type}\\b`, "i"))).toBeVisible();
  expect(queries.getByText(new RegExp(`\\b${contributor.contributions}\\b`))).toBeVisible();

  if (contributor.avatarUrl === null) {
    expect(queries.queryByRole("img")).not.toBeInTheDocument();
  } else {
    const avatar = queries.getByRole("img", { name: new RegExp(contributor.username, "i") });
    expect(avatar).toBeVisible();
    expect(avatar).toHaveAttribute("src", contributor.avatarUrl);
  }

  if (contributor.url === null) {
    expect(queries.queryByRole("link")).not.toBeInTheDocument();
  } else {
    const profileLinks = queries.getAllByRole("link");
    expect(profileLinks.length).toBeGreaterThan(0);

    for (const link of profileLinks) {
      expect(link).toBeVisible();
      expect(link).toHaveAttribute("href", contributor.url);
    }
  }

  return item;
}

function formatPercentagePattern(percentage: number): RegExp {
  const pattern = Number.isInteger(percentage)
    ? `${percentage}(?:\\.0)?`
    : String(percentage).replace(".", "\\.");

  return new RegExp(`\\b${pattern}\\s*%`);
}

function parseDayName(text: string | null | undefined): CommitFrequencyDayName | null {
  const normalized = (text ?? "").trim().toLowerCase();

  return (
    COMMIT_FREQUENCY_DAYS.find((day) => new RegExp(`\\b${day}\\b`, "i").test(normalized)) ?? null
  );
}

function getSelectedDayName(dayDropdown: HTMLElement): CommitFrequencyDayName | null {
  if (dayDropdown instanceof HTMLSelectElement) {
    const selectedOption = dayDropdown.selectedOptions[0];
    return parseDayName(selectedOption?.textContent) ?? parseDayName(dayDropdown.value);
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
      .map(
        (option) => parseDayName(option.textContent) ?? parseDayName(option.getAttribute("value")),
      )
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
  const dayPattern = new RegExp(`\\b${day}\\b`, "i");

  if (dayDropdown instanceof HTMLSelectElement) {
    const targetOption = within(dayDropdown)
      .getAllByRole("option")
      .find(
        (option) =>
          dayPattern.test((option.textContent ?? "").trim()) ||
          dayPattern.test(option.getAttribute("value") ?? ""),
      );

    expect(targetOption).toBeDefined();
    await user.selectOptions(dayDropdown, targetOption!);
    return;
  }

  await user.click(dayDropdown);
  const option = await screen.findByRole("option", { name: dayPattern });
  await user.click(option);
}

async function selectDayAndExpectBarChart(
  user: UserEvent,
  section: HTMLElement,
  dayDropdown: HTMLElement,
  day: CommitFrequencyDayName,
  hours: readonly number[],
  assertChart?: (barChart: ReturnType<typeof expectBarChartMatchesHours>) => void,
) {
  await selectDayOption(user, dayDropdown, day);
  expect(getSelectedDayName(dayDropdown)).toBe(day);

  await waitFor(() => {
    const barChart = expectBarChartMatchesHours(section, hours);
    assertChart?.(barChart);
  });
}

describe("Dashboard page", () => {
  describe("repository overview", () => {
    it("displays the repository overview after submitting a valid owner and repository on the home page", async () => {
      const overview = createRepositoryOverview({
        watchers: 7,
        createdAt: "2011-01-26T12:00:00Z",
        updatedAt: "2025-06-15T12:00:00Z",
        pushedAt: "2026-03-10T12:00:00Z",
      });

      await openDashboardWith({ overview });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();

      const ownerAvatar = overviewQueries.getByRole("img", { name: /octocat/i });
      expect(ownerAvatar).toBeVisible();
      expect(ownerAvatar).toHaveAttribute("src", overview.ownerAvatarUrl);

      expect(overviewQueries.getByText(repositoryOverviewFixture.description)).toBeVisible();

      const repositoryLink = overviewQueries.getByRole("link", { name: /github/i });
      expect(repositoryLink).toBeVisible();
      expect(repositoryLink).toHaveAttribute("href", overview.url);

      expect(overviewQueries.getByText(repositoryOverviewFixture.language)).toBeVisible();
      expect(overviewQueries.getByText(repositoryOverviewFixture.license)).toBeVisible();
      expect(overviewQueries.getByText(overview.defaultBranch)).toBeVisible();
      expect(overviewQueries.getByText("demo")).toBeVisible();

      expect(overviewQueries.getByText(/stars/i)).toBeVisible();
      expect(overviewQueries.getByText("42")).toBeVisible();
      expect(overviewQueries.getByText(/forks/i)).toBeVisible();
      expect(overviewQueries.getByText("10")).toBeVisible();
      expect(overviewQueries.getByText(/watchers/i)).toBeVisible();
      expect(overviewQueries.getByText("7")).toBeVisible();
      expect(overviewQueries.getByText(/open issues/i)).toBeVisible();
      expect(overviewQueries.getByText("2")).toBeVisible();

      expect(overviewQueries.getByText(/created/i)).toBeVisible();
      expect(overviewQueries.getByText(/2011/)).toBeVisible();
      expect(overviewQueries.getByText(/updated/i)).toBeVisible();
      expect(overviewQueries.getByText(/2025/)).toBeVisible();
      expect(overviewQueries.getByText(/pushed/i)).toBeVisible();
      expect(overviewQueries.getByText(/2026/)).toBeVisible();

      expect(overviewQueries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
      expect(overviewQueries.queryByText(/^archived$/i)).not.toBeInTheDocument();
      expect(overviewQueries.queryByText(/^fork$/i)).not.toBeInTheDocument();
    });

    it("displays homepage, archived status, fork status, and all topics when present", async () => {
      const homepage = "https://octocat.github.io/hello-world";
      const overview = createRepositoryOverview({
        homepage,
        topics: ["demo", "dashboard"],
        isArchived: true,
        isFork: true,
      });

      await openDashboardWith({ overview });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();

      const homepageLink = overviewQueries.getByRole("link", { name: /homepage/i });
      expect(homepageLink).toBeVisible();
      expect(homepageLink).toHaveAttribute("href", homepage);

      expect(overviewQueries.getByText(/^archived$/i)).toBeVisible();
      expect(overviewQueries.getByText(/^fork$/i)).toBeVisible();
      expect(overviewQueries.getByText("demo")).toBeVisible();
      expect(overviewQueries.getByText("dashboard")).toBeVisible();
    });

    it("displays the repository overview cleanly when optional fields are null or empty", async () => {
      const overview = createRepositoryOverview({
        description: null,
        homepage: null,
        language: null,
        license: null,
        topics: [],
      });

      await openDashboardWith({ overview });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const overviewQueries = within(overviewSection);

      expect(overviewQueries.getByRole("heading", { name: overview.fullName })).toBeVisible();
      expect(overviewQueries.getByRole("link", { name: /github/i })).toHaveAttribute(
        "href",
        overview.url,
      );
      expect(overviewQueries.getByText(overview.defaultBranch)).toBeVisible();
      expect(overviewQueries.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
    });
  });

  describe("repository health", () => {
    it("displays repository health checks below the overview after submitting a valid owner and repository", async () => {
      const licenseUrl = "https://github.com/octocat/hello-world/blob/main/LICENSE";
      const health = createRepositoryHealth({
        healthPercentage: 100,
        updatedAt: "2025-11-15T12:00:00Z",
        files: {
          license: {
            name: "Apache License 2.0",
            spdxId: "Apache-2.0",
            url: licenseUrl,
          },
        },
      });

      await openDashboardWith({ health });

      const overviewHeading = await screen.findByRole("heading", {
        name: repositoryOverviewFixture.fullName,
      });
      const healthSection = await findTitledSection(/health/i);

      expect(overviewHeading).toBeVisible();
      expectElementBefore(overviewHeading, healthSection);
      expectElementBefore(screen.getByText(/pushed/i), healthSection);

      expect(within(healthSection).getByText(/100%/)).toBeVisible();
      expect(within(healthSection).getByText(/updated/i)).toBeVisible();
      expect(within(healthSection).getByText(/2025/)).toBeVisible();

      expectPresentHealthCheck(healthSection, /description/i);
      expectPresentHealthCheck(healthSection, /documentation/i, {
        href: repositoryHealthFixture.documentation,
      });
      expectPresentHealthCheck(healthSection, /readme/i, {
        href: repositoryHealthFixture.files.readme,
      });
      expectPresentHealthCheck(healthSection, /contributing/i, {
        href: repositoryHealthFixture.files.contributing,
      });
      expectPresentHealthCheck(healthSection, /issue template/i, {
        href: repositoryHealthFixture.files.issueTemplate,
      });
      expectPresentHealthCheck(healthSection, /pull request template/i, {
        href: repositoryHealthFixture.files.pullRequestTemplate,
      });
      expectPresentHealthCheck(healthSection, /code of conduct/i, {
        href: repositoryHealthFixture.files.codeOfConduct.url,
        details: [repositoryHealthFixture.files.codeOfConduct.name],
      });
      expectPresentHealthCheck(healthSection, /license/i, {
        href: licenseUrl,
        details: [/Apache License 2\.0/, /Apache-2\.0/],
      });
    });

    it("indicates missing health checks and omits links when optional health fields are null", async () => {
      const health = createRepositoryHealth({
        healthPercentage: 25,
        description: null,
        documentation: null,
        updatedAt: null,
        files: {
          contributing: null,
          issueTemplate: null,
          pullRequestTemplate: null,
          codeOfConduct: null,
          license: null,
        },
      });

      await openDashboardWith({ health });

      const healthSection = await screen.findByRole("region", { name: /health/i });

      expect(within(healthSection).getByText(/25%/)).toBeVisible();
      expect(within(healthSection).queryByText(/updated/i)).not.toBeInTheDocument();

      expectPresentHealthCheck(healthSection, /readme/i, {
        href: repositoryHealthFixture.files.readme,
      });

      for (const label of [
        /description/i,
        /documentation/i,
        /contributing/i,
        /issue template/i,
        /pull request template/i,
        /code of conduct/i,
        /license/i,
      ]) {
        expectMissingHealthCheck(healthSection, label);
      }
    });

    it("displays code of conduct and license names without links when their optional details are null", async () => {
      const health = createRepositoryHealth({
        healthPercentage: 75,
        files: {
          codeOfConduct: {
            name: "Other",
            url: null,
          },
          license: {
            name: "Custom License",
            spdxId: null,
            url: null,
          },
        },
      });

      await openDashboardWith({ health });

      const healthSection = await screen.findByRole("region", { name: /health/i });

      expectPresentHealthCheck(healthSection, /code of conduct/i, {
        hasLink: false,
        details: ["Other"],
      });
      expectPresentHealthCheck(healthSection, /license/i, {
        hasLink: false,
        details: ["Custom License"],
      });
    });
  });

  describe("repository contributors", () => {
    it("displays repository contributors on the right of the health check section after submitting a valid owner and repository", async () => {
      const contributors = repositoryContributorsFixture;

      await openDashboardWith({ contributors });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await findTitledSection(/contributors/i);

      expect(overviewSection).toBeVisible();
      expect(healthSection).toBeVisible();

      expectDisjointElements(contributorsSection, [overviewSection, healthSection]);
      expectElementsInOrder([overviewSection, healthSection, contributorsSection]);

      expectVisibleText(contributorsSection, /contribution/i);
      expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(
        contributors.contributors.length,
      );

      const contributorItems = contributors.contributors.map((contributor) =>
        expectContributorDetails(contributorsSection, contributor),
      );

      expectElementsInOrder(contributorItems);
    });

    it("displays contributor details without an avatar image or profile link when optional fields are null", async () => {
      const contributors = createRepositoryContributors({
        contributors: [
          {
            username: "external-author",
            avatarUrl: null,
            url: null,
            type: "Anonymous",
            contributions: 1,
          },
          {
            username: "grace-hopper",
            avatarUrl: null,
            url: "https://github.com/grace-hopper",
            type: "User",
            contributions: 5,
          },
          {
            username: "ada-lovelace",
            avatarUrl: "https://avatars.githubusercontent.com/u/999?v=4",
            url: null,
            type: "User",
            contributions: 3,
          },
        ],
      });

      await openDashboardWith({ contributors });

      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });

      expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(3);

      for (const contributor of contributors.contributors) {
        expectContributorDetails(contributorsSection, contributor);
      }
    });

    it("displays an empty state when the repository has no contributors", async () => {
      await openDashboardWith({
        contributors: createRepositoryContributors({ contributors: [] }),
      });

      const contributorsSection = await findTitledSection(/contributors/i);

      expect(within(contributorsSection).queryAllByRole("listitem")).toHaveLength(0);
      expect(within(contributorsSection).getByText(/no contributors?/i)).toBeVisible();
    });
  });

  describe("repository languages", () => {
    it("displays repository languages with a donut chart after submitting a valid owner and repository", async () => {
      const languages = repositoryLanguagesFixture;

      await openDashboardWith({ languages });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });
      const languagesSection = await findTitledSection(/languages/i);

      expectDisjointElements(languagesSection, [
        overviewSection,
        healthSection,
        contributorsSection,
      ]);
      expectElementBefore(overviewSection, languagesSection);

      await expectDonutChart(languagesSection, languages.languages.length);

      const languageElements = languages.languages.map((language) => {
        const nameElement = expectVisibleText(
          languagesSection,
          new RegExp(`\\b${language.name}\\b`),
        );
        expectVisibleText(languagesSection, formatPercentagePattern(language.percentage));

        return nameElement;
      });

      expectElementsInOrder(languageElements);
    });

    it("displays a single-language repository with a donut chart", async () => {
      const languages = createRepositoryLanguages({
        totalBytes: 4200,
        languages: [
          {
            name: "Rust",
            bytes: 4200,
            percentage: 100,
          },
        ],
      });

      await openDashboardWith({ languages });

      const languagesSection = await findTitledSection(/languages/i);

      await expectDonutChart(languagesSection, 1);
      expectVisibleText(languagesSection, /\bRust\b/);
      expectVisibleText(languagesSection, formatPercentagePattern(100));
    });

    it("displays an empty state without a donut chart when the repository has no languages", async () => {
      await openDashboardWith({
        languages: createRepositoryLanguages({ totalBytes: 0, languages: [] }),
      });

      const languagesSection = await findTitledSection(/languages/i);

      expect(within(languagesSection).getByText(/no languages?/i)).toBeVisible();
      expect(getDonutChart(languagesSection)).toBeNull();
    });
  });

  describe("hourly commits", () => {
    it("displays hourly commits with a day selector dropdown and a bar chart after submitting a valid owner and repository", async () => {
      const commitFrequency = repositoryCommitFrequencyFixture;

      const { user } = await openDashboardWith({ commitFrequency });

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });
      const languagesSection = await screen.findByRole("region", { name: /languages/i });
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
        expectBarChartMatchesHours(hourlyCommitsSection, initialDayData!.hours);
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

      const { user } = await openDashboardWith({ commitFrequency });

      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });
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

      const { user } = await openDashboardWith({ commitFrequency });

      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });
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
      await openDashboardWith({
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
});
