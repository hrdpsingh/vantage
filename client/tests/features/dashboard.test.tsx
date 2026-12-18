import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import {
  COMMIT_FREQUENCY_DAYS,
  type CommitFrequencyDayName,
  createCommitFrequencyDays,
  createHourlyCounts,
  createRepositoryCommitFrequency,
} from "../fixtures/repositoryCommitFrequency";
import {
  createRepositoryContributors,
  type RepositoryContributor,
} from "../fixtures/repositoryContributors";
import { createRepositoryHealth, repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { createRepositoryLanguages } from "../fixtures/repositoryLanguages";
import {
  createRepositoryOverview,
  repositoryOverviewFixture,
} from "../fixtures/repositoryOverview";
import { expectElementBefore } from "../helpers/dom";
import { mockRepositoryApi } from "../helpers/msw";
import { openRepositoryDashboard } from "../helpers/navigation";

type HealthCheckLinkExpectation =
  | { href: string; hasLink?: never }
  | { href?: never; hasLink: false }
  | { href?: never; hasLink?: never };

type PresentHealthCheckOptions = HealthCheckLinkExpectation & {
  details?: Array<string | RegExp>;
};

function getHealthCheckItem(healthSection: HTMLElement, label: RegExp): HTMLElement {
  const items = within(healthSection).getAllByRole("listitem");
  const match = items.find((item) => label.test(item.textContent ?? ""));

  expect(match).toBeDefined();

  return match!;
}

function expectPresentHealthCheck(
  healthSection: HTMLElement,
  label: RegExp,
  options: PresentHealthCheckOptions = {},
) {
  const item = getHealthCheckItem(healthSection, label);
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
  const item = getHealthCheckItem(healthSection, label);
  const queries = within(item);

  expect(queries.getByText(/\bmissing\b/i)).toBeVisible();
  expect(queries.queryByRole("link")).not.toBeInTheDocument();
}

function getContributorItem(contributorsSection: HTMLElement, username: string): HTMLElement {
  const items = within(contributorsSection).getAllByRole("listitem");
  const match = items.find((item) => (item.textContent ?? "").includes(username));

  expect(match).toBeDefined();

  return match!;
}

function expectContributorDetails(
  contributorsSection: HTMLElement,
  contributor: RepositoryContributor,
): HTMLElement {
  const item = getContributorItem(contributorsSection, contributor.username);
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

const SVG_ARC_RADII_PATTERN =
  /[Aa]\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)[\s,]+([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)/g;

function isDonutSectorPath(path: SVGPathElement, svg: SVGSVGElement): boolean {
  const fill = path.getAttribute("fill") ?? svg.getAttribute("fill");

  if (fill === "none" || fill === "transparent") {
    return false;
  }

  const d = path.getAttribute("d") ?? "";
  const radii = new Set<number>();

  for (const match of d.matchAll(SVG_ARC_RADII_PATTERN)) {
    const rx = Number(match[1]);
    const ry = Number(match[2]);

    if (rx > 0 && ry > 0) {
      radii.add(Number(rx.toFixed(2)));
    }
  }

  return radii.size >= 2;
}

function hasStrokeDashArray(circle: SVGCircleElement): boolean {
  return Boolean(circle.getAttribute("stroke-dasharray")) || Boolean(circle.style.strokeDasharray);
}

function isDonutRingCircle(circle: SVGCircleElement, svg: SVGSVGElement): boolean {
  const fill = circle.getAttribute("fill") ?? svg.getAttribute("fill");

  if (fill !== "none" && fill !== "transparent") {
    return false;
  }

  const radius = Number(circle.getAttribute("r"));

  if (!Number.isFinite(radius) || radius <= 0) {
    return false;
  }

  const stroke = circle.getAttribute("stroke") ?? svg.getAttribute("stroke");

  if (!stroke || stroke === "none" || stroke === "transparent" || stroke === "currentColor") {
    return false;
  }

  const strokeWidthAttr =
    circle.getAttribute("stroke-width") ??
    circle.style.strokeWidth ??
    svg.getAttribute("stroke-width");
  const strokeWidth = strokeWidthAttr ? Number.parseFloat(strokeWidthAttr) : Number.NaN;

  if (Number.isFinite(strokeWidth) && (strokeWidth <= 0 || strokeWidth >= radius * 2)) {
    return false;
  }

  return hasStrokeDashArray(circle) || (Number.isFinite(strokeWidth) && strokeWidth > 2);
}

function getDonutChart(languagesSection: HTMLElement): {
  svg: SVGSVGElement;
  segments: SVGElement[];
} | null {
  const svgs = Array.from(languagesSection.querySelectorAll("svg"));

  for (const svg of svgs) {
    const pathSegments = Array.from(svg.querySelectorAll("path")).filter((path) =>
      isDonutSectorPath(path, svg),
    );

    if (pathSegments.length > 0) {
      return { svg, segments: pathSegments };
    }

    const ringCircles = Array.from(svg.querySelectorAll("circle")).filter((circle) =>
      isDonutRingCircle(circle, svg),
    );

    if (ringCircles.length > 0) {
      const dashedCircles = ringCircles.filter(hasStrokeDashArray);

      return {
        svg,
        segments: dashedCircles.length > 0 ? dashedCircles : ringCircles,
      };
    }
  }

  return null;
}

function expectVisibleText(container: HTMLElement, text: RegExp): HTMLElement {
  const matches = within(container).getAllByText(text);
  expect(matches.length).toBeGreaterThan(0);

  for (const match of matches) {
    expect(match).toBeVisible();
  }

  return matches[0]!;
}

function formatPercentagePattern(percentage: number): RegExp {
  const pattern = Number.isInteger(percentage)
    ? `${percentage}(?:\\.0)?`
    : String(percentage).replace(".", "\\.");

  return new RegExp(`\\b${pattern}\\s*%`);
}

const SVG_PATH_TOKEN_PATTERN = /[MmLlHhVvAaZz]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;

interface BarRect {
  element: SVGElement;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface BarChartBar {
  element: SVGElement;
  axisPosition: number;
  magnitude: number;
}

function parseSvgNumber(value: string | null): number {
  return value === null ? Number.NaN : Number.parseFloat(value);
}

function parseClosedPathBounds(
  d: string,
): { x: number; y: number; width: number; height: number } | null {
  const tokens = d.match(SVG_PATH_TOKEN_PATTERN);

  if (!tokens || tokens.length === 0) {
    return null;
  }

  let index = 0;
  let command = "";
  let currentX = 0;
  let currentY = 0;
  let startX = 0;
  let startY = 0;
  let closed = false;
  const xs: number[] = [];
  const ys: number[] = [];

  const recordPoint = (x: number, y: number) => {
    xs.push(x);
    ys.push(y);
  };

  const readNumber = (): number => {
    const value = Number(tokens[index]);
    index += 1;
    return value;
  };

  while (index < tokens.length) {
    const token = tokens[index]!;

    if (/^[MmLlHhVvAaZz]$/.test(token)) {
      command = token;
      index += 1;

      if (command === "Z" || command === "z") {
        closed = true;
        currentX = startX;
        currentY = startY;
      }

      continue;
    }

    if (command === "M" || command === "m") {
      const dx = readNumber();
      const dy = readNumber();
      currentX = command === "M" ? dx : currentX + dx;
      currentY = command === "M" ? dy : currentY + dy;
      startX = currentX;
      startY = currentY;
      recordPoint(currentX, currentY);
      command = command === "M" ? "L" : "l";
    } else if (command === "L" || command === "l") {
      const dx = readNumber();
      const dy = readNumber();
      currentX = command === "L" ? dx : currentX + dx;
      currentY = command === "L" ? dy : currentY + dy;
      recordPoint(currentX, currentY);
    } else if (command === "H" || command === "h") {
      const dx = readNumber();
      currentX = command === "H" ? dx : currentX + dx;
      recordPoint(currentX, currentY);
    } else if (command === "V" || command === "v") {
      const dy = readNumber();
      currentY = command === "V" ? dy : currentY + dy;
      recordPoint(currentX, currentY);
    } else if (command === "A" || command === "a") {
      index += 5;
      const dx = readNumber();
      const dy = readNumber();
      currentX = command === "A" ? dx : currentX + dx;
      currentY = command === "A" ? dy : currentY + dy;
      recordPoint(currentX, currentY);
    } else {
      return null;
    }
  }

  if (
    !closed ||
    xs.length < 4 ||
    xs.some((x) => !Number.isFinite(x)) ||
    ys.some((y) => !Number.isFinite(y))
  ) {
    return null;
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;

  if (width <= 0 || height <= 0) {
    return null;
  }

  return { x: minX, y: minY, width, height };
}

function getBarRect(element: SVGElement, svg: SVGSVGElement): BarRect | null {
  if (element.closest("defs, clipPath, mask, pattern") !== null) {
    return null;
  }

  const fill = element.getAttribute("fill") ?? svg.getAttribute("fill");

  if (fill === "none" || fill === "transparent") {
    return null;
  }

  const tagName = element.tagName.toLowerCase();

  if (tagName === "rect") {
    const x = parseSvgNumber(element.getAttribute("x") ?? "0");
    const y = parseSvgNumber(element.getAttribute("y") ?? "0");
    const width = parseSvgNumber(element.getAttribute("width"));
    const height = parseSvgNumber(element.getAttribute("height"));

    if (!Number.isFinite(x) || !Number.isFinite(y) || width <= 0 || height <= 0) {
      return null;
    }

    return { element, x, y, width, height };
  }

  if (tagName === "path") {
    const d = element.getAttribute("d") ?? "";

    if (!/[Zz]\s*$/.test(d)) {
      return null;
    }

    const attrX = parseSvgNumber(element.getAttribute("x"));
    const attrY = parseSvgNumber(element.getAttribute("y"));
    const attrWidth = parseSvgNumber(element.getAttribute("width"));
    const attrHeight = parseSvgNumber(element.getAttribute("height"));

    if (
      Number.isFinite(attrX) &&
      Number.isFinite(attrY) &&
      Number.isFinite(attrWidth) &&
      Number.isFinite(attrHeight) &&
      attrWidth > 0 &&
      attrHeight > 0
    ) {
      return { element, x: attrX, y: attrY, width: attrWidth, height: attrHeight };
    }

    if (isDonutSectorPath(element as SVGPathElement, svg)) {
      return null;
    }

    const bounds = parseClosedPathBounds(d);

    if (!bounds) {
      return null;
    }

    return { element, ...bounds };
  }

  return null;
}

function groupAlignedBars(
  rects: BarRect[],
  getBaseline: (rect: BarRect) => number,
  getAxisPosition: (rect: BarRect) => number,
  getMagnitude: (rect: BarRect) => number,
): BarChartBar[] {
  let bestGroup: BarRect[] = [];

  for (const anchor of rects) {
    const anchorBaseline = getBaseline(anchor);
    const aligned = rects.filter((rect) => Math.abs(getBaseline(rect) - anchorBaseline) <= 2);

    if (aligned.length > bestGroup.length) {
      bestGroup = aligned;
    }
  }

  return bestGroup
    .map((rect) => ({
      element: rect.element,
      axisPosition: getAxisPosition(rect),
      magnitude: getMagnitude(rect),
    }))
    .sort((first, second) => first.axisPosition - second.axisPosition);
}

function getBarChart(section: HTMLElement): {
  svg: SVGSVGElement;
  bars: BarChartBar[];
} | null {
  const svgs = Array.from(section.querySelectorAll("svg"));

  for (const svg of svgs) {
    const svgWidth = parseSvgNumber(svg.getAttribute("width"));
    const svgHeight = parseSvgNumber(svg.getAttribute("height"));

    if (
      Number.isFinite(svgWidth) &&
      Number.isFinite(svgHeight) &&
      svgWidth <= 32 &&
      svgHeight <= 32
    ) {
      continue;
    }

    const candidates = Array.from(svg.querySelectorAll<SVGElement>("rect, path"))
      .map((element) => getBarRect(element, svg))
      .filter((rect): rect is BarRect => rect !== null)
      .filter(
        (rect) =>
          !(
            Number.isFinite(svgWidth) &&
            Number.isFinite(svgHeight) &&
            rect.width >= svgWidth * 0.85 &&
            rect.height >= svgHeight * 0.85
          ),
      );

    if (candidates.length === 0) {
      continue;
    }

    if (candidates.length === 1) {
      const only = candidates[0]!;
      return {
        svg,
        bars: [
          {
            element: only.element,
            axisPosition: only.x + only.width / 2,
            magnitude: only.height,
          },
        ],
      };
    }

    const verticalBars = groupAlignedBars(
      candidates,
      (rect) => rect.y + rect.height,
      (rect) => rect.x + rect.width / 2,
      (rect) => rect.height,
    );
    const horizontalBars = groupAlignedBars(
      candidates,
      (rect) => rect.x,
      (rect) => rect.y + rect.height / 2,
      (rect) => rect.width,
    );

    const bars = verticalBars.length >= horizontalBars.length ? verticalBars : horizontalBars;

    if (bars.length > 0) {
      return { svg, bars };
    }
  }

  return null;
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
    const options = within(dayDropdown).getAllByRole("option");

    return options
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
    const options = within(dayDropdown).getAllByRole("option");
    const targetOption = options.find(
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

function expectBarChartMatchesHours(section: HTMLElement, hours: readonly number[]) {
  const nonZeroEntries = hours
    .map((commits, hour) => ({ hour, commits }))
    .filter((entry) => entry.commits > 0);

  const barChart = getBarChart(section);

  if (nonZeroEntries.length === 0) {
    expect(barChart?.bars ?? []).toHaveLength(0);
    return null;
  }

  expect(barChart).not.toBeNull();
  expect(barChart!.svg).toBeVisible();
  expect(barChart!.bars).toHaveLength(nonZeroEntries.length);

  let maxIndex = 0;

  for (let index = 1; index < nonZeroEntries.length; index += 1) {
    if (nonZeroEntries[index]!.commits > nonZeroEntries[maxIndex]!.commits) {
      maxIndex = index;
    }
  }

  const maxEntry = nonZeroEntries[maxIndex]!;
  const maxBar = barChart!.bars[maxIndex]!;

  expect(maxBar.magnitude).toBeGreaterThan(0);

  for (let index = 0; index < nonZeroEntries.length; index += 1) {
    const currentBar = barChart!.bars[index]!;
    const currentEntry = nonZeroEntries[index]!;

    if (index > 0) {
      expect(currentBar.axisPosition).toBeGreaterThan(barChart!.bars[index - 1]!.axisPosition);
    }

    expect(currentBar.magnitude).toBeGreaterThan(0);

    const expectedRatio = currentEntry.commits / maxEntry.commits;
    const actualRatio = currentBar.magnitude / maxBar.magnitude;

    expect(Math.abs(actualRatio - expectedRatio)).toBeLessThan(0.1);
  }

  return barChart!;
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

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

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

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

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

      mockRepositoryApi({ overview });
      await openRepositoryDashboard();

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

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

      const overviewHeading = await screen.findByRole("heading", {
        name: repositoryOverviewFixture.fullName,
      });
      const healthSection = await screen.findByRole("region", { name: /health/i });

      expect(overviewHeading).toBeVisible();
      expect(healthSection).toBeVisible();
      expect(within(healthSection).getByRole("heading", { name: /health/i })).toBeVisible();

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

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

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

      mockRepositoryApi({ health });
      await openRepositoryDashboard();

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
      const contributors = createRepositoryContributors({
        contributors: [
          {
            username: "octocat",
            avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
            url: "https://github.com/octocat",
            type: "User",
            contributions: 128,
          },
          {
            username: "hubot",
            avatarUrl: "https://avatars.githubusercontent.com/u/480938?v=4",
            url: "https://github.com/hubot",
            type: "Bot",
            contributions: 37,
          },
        ],
      });

      mockRepositoryApi({ contributors });
      await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });

      expect(overviewSection).toBeVisible();
      expect(healthSection).toBeVisible();
      expect(contributorsSection).toBeVisible();
      expect(
        within(contributorsSection).getByRole("heading", { name: /contributors/i }),
      ).toBeVisible();

      expect(overviewSection).not.toContainElement(contributorsSection);
      expect(healthSection).not.toContainElement(contributorsSection);
      expect(contributorsSection).not.toContainElement(healthSection);
      expectElementBefore(overviewSection, healthSection);
      expectElementBefore(healthSection, contributorsSection);

      const contributionLabels = within(contributorsSection).getAllByText(/contribution/i);
      expect(contributionLabels.length).toBeGreaterThan(0);

      for (const label of contributionLabels) {
        expect(label).toBeVisible();
      }

      expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(2);

      const firstContributor = expectContributorDetails(
        contributorsSection,
        contributors.contributors[0]!,
      );
      const secondContributor = expectContributorDetails(
        contributorsSection,
        contributors.contributors[1]!,
      );

      expectElementBefore(firstContributor, secondContributor);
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

      mockRepositoryApi({ contributors });
      await openRepositoryDashboard();

      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });

      expect(within(contributorsSection).getAllByRole("listitem")).toHaveLength(3);

      for (const contributor of contributors.contributors) {
        expectContributorDetails(contributorsSection, contributor);
      }
    });

    it("displays an empty state when the repository has no contributors", async () => {
      const contributors = createRepositoryContributors({
        contributors: [],
      });

      mockRepositoryApi({ contributors });
      await openRepositoryDashboard();

      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });

      expect(contributorsSection).toBeVisible();
      expect(
        within(contributorsSection).getByRole("heading", { name: /contributors/i }),
      ).toBeVisible();
      expect(within(contributorsSection).queryAllByRole("listitem")).toHaveLength(0);
      expect(within(contributorsSection).getByText(/no contributors?/i)).toBeVisible();
    });
  });

  describe("repository languages", () => {
    it("displays repository languages with a donut chart after submitting a valid owner and repository", async () => {
      const languages = createRepositoryLanguages({
        totalBytes: 10000,
        languages: [
          {
            name: "TypeScript",
            bytes: 6540,
            percentage: 65.4,
          },
          {
            name: "CSS",
            bytes: 2460,
            percentage: 24.6,
          },
          {
            name: "HTML",
            bytes: 1000,
            percentage: 10,
          },
        ],
      });

      mockRepositoryApi({ languages });
      await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });
      const languagesSection = await screen.findByRole("region", { name: /languages/i });

      expect(languagesSection).toBeVisible();
      expect(within(languagesSection).getByRole("heading", { name: /languages/i })).toBeVisible();

      expect(overviewSection).not.toContainElement(languagesSection);
      expect(healthSection).not.toContainElement(languagesSection);
      expect(contributorsSection).not.toContainElement(languagesSection);
      expect(languagesSection).not.toContainElement(overviewSection);
      expect(languagesSection).not.toContainElement(healthSection);
      expect(languagesSection).not.toContainElement(contributorsSection);
      expectElementBefore(overviewSection, languagesSection);

      await waitFor(() => {
        const donutChart = getDonutChart(languagesSection);
        expect(donutChart).not.toBeNull();
        expect(donutChart!.svg).toBeVisible();
        expect(donutChart!.segments).toHaveLength(languages.languages.length);
      });

      const languageElements = languages.languages.map((language) => {
        const nameElement = expectVisibleText(
          languagesSection,
          new RegExp(`\\b${language.name}\\b`),
        );
        expectVisibleText(languagesSection, formatPercentagePattern(language.percentage));

        return nameElement;
      });

      expectElementBefore(languageElements[0]!, languageElements[1]!);
      expectElementBefore(languageElements[1]!, languageElements[2]!);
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

      mockRepositoryApi({ languages });
      await openRepositoryDashboard();

      const languagesSection = await screen.findByRole("region", { name: /languages/i });

      expect(languagesSection).toBeVisible();
      expect(within(languagesSection).getByRole("heading", { name: /languages/i })).toBeVisible();

      await waitFor(() => {
        const donutChart = getDonutChart(languagesSection);
        expect(donutChart).not.toBeNull();
        expect(donutChart!.svg).toBeVisible();
        expect(donutChart!.segments).toHaveLength(1);
      });

      expectVisibleText(languagesSection, /\bRust\b/);
      expectVisibleText(languagesSection, formatPercentagePattern(100));
    });

    it("displays an empty state without a donut chart when the repository has no languages", async () => {
      const languages = createRepositoryLanguages({
        totalBytes: 0,
        languages: [],
      });

      mockRepositoryApi({ languages });
      await openRepositoryDashboard();

      const languagesSection = await screen.findByRole("region", { name: /languages/i });

      expect(languagesSection).toBeVisible();
      expect(within(languagesSection).getByRole("heading", { name: /languages/i })).toBeVisible();
      expect(within(languagesSection).getByText(/no languages?/i)).toBeVisible();
      expect(getDonutChart(languagesSection)).toBeNull();
    });
  });

  describe("hourly commits", () => {
    it("displays hourly commits with a day selector dropdown and a bar chart after submitting a valid owner and repository", async () => {
      const commitFrequency = createRepositoryCommitFrequency();

      mockRepositoryApi({ commitFrequency });
      const { user } = await openRepositoryDashboard();

      const overviewSection = await screen.findByRole("region", { name: /overview/i });
      const healthSection = await screen.findByRole("region", { name: /health/i });
      const contributorsSection = await screen.findByRole("region", { name: /contributors/i });
      const languagesSection = await screen.findByRole("region", { name: /languages/i });
      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });

      expect(hourlyCommitsSection).toBeVisible();
      expect(
        within(hourlyCommitsSection).getByRole("heading", { name: /hourly commits/i }),
      ).toBeVisible();

      expect(overviewSection).not.toContainElement(hourlyCommitsSection);
      expect(healthSection).not.toContainElement(hourlyCommitsSection);
      expect(contributorsSection).not.toContainElement(hourlyCommitsSection);
      expect(languagesSection).not.toContainElement(hourlyCommitsSection);
      expect(hourlyCommitsSection).not.toContainElement(overviewSection);
      expect(hourlyCommitsSection).not.toContainElement(healthSection);
      expect(hourlyCommitsSection).not.toContainElement(contributorsSection);
      expect(hourlyCommitsSection).not.toContainElement(languagesSection);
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

      mockRepositoryApi({ commitFrequency });
      const { user } = await openRepositoryDashboard();

      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });
      const dayDropdown = within(hourlyCommitsSection).getByRole("combobox", { name: /day/i });

      await selectDayOption(user, dayDropdown, "wednesday");
      expect(getSelectedDayName(dayDropdown)).toBe("wednesday");

      await waitFor(() => {
        expectBarChartMatchesHours(hourlyCommitsSection, wednesdayHours);
      });

      await selectDayOption(user, dayDropdown, "monday");
      expect(getSelectedDayName(dayDropdown)).toBe("monday");

      await waitFor(() => {
        const barChart = expectBarChartMatchesHours(hourlyCommitsSection, mondayHours);
        const [barAt2, barAt4, barAt20] = barChart!.bars;

        expect(barAt20!.axisPosition - barAt4!.axisPosition).toBeGreaterThan(
          (barAt4!.axisPosition - barAt2!.axisPosition) * 3,
        );
      });

      await selectDayOption(user, dayDropdown, "friday");
      expect(getSelectedDayName(dayDropdown)).toBe("friday");

      await waitFor(() => {
        expectBarChartMatchesHours(hourlyCommitsSection, fridayHours);
      });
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

      mockRepositoryApi({ commitFrequency });
      const { user } = await openRepositoryDashboard();

      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });
      const dayDropdown = within(hourlyCommitsSection).getByRole("combobox", { name: /day/i });

      await selectDayOption(user, dayDropdown, "sunday");
      expect(getSelectedDayName(dayDropdown)).toBe("sunday");
      expect(dayDropdown).toBeVisible();

      await waitFor(() => {
        expectBarChartMatchesHours(hourlyCommitsSection, sundayHours);
      });

      await selectDayOption(user, dayDropdown, "monday");
      expect(getSelectedDayName(dayDropdown)).toBe("monday");

      await waitFor(() => {
        expectBarChartMatchesHours(hourlyCommitsSection, mondayHours);
      });
    });

    it("displays an empty state without a bar chart when the repository has no commits", async () => {
      const commitFrequency = createRepositoryCommitFrequency({
        totalCommits: 0,
        days: createCommitFrequencyDays(),
      });

      mockRepositoryApi({ commitFrequency });
      await openRepositoryDashboard();

      const hourlyCommitsSection = await screen.findByRole("region", { name: /hourly commits/i });

      expect(hourlyCommitsSection).toBeVisible();
      expect(
        within(hourlyCommitsSection).getByRole("heading", { name: /hourly commits/i }),
      ).toBeVisible();
      expect(within(hourlyCommitsSection).getByText(/no (?:hourly )?commits?/i)).toBeVisible();
      expect(getBarChart(hourlyCommitsSection)).toBeNull();
    });
  });
});
