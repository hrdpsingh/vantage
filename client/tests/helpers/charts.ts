import { waitFor } from "@testing-library/react";
import { expect } from "vitest";

const SVG_ARC_RADII_PATTERN =
  /[Aa]\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)[\s,]+([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)/g;
const SVG_PATH_TOKEN_PATTERN = /[MmLlHhVvAaZz]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface BarRect extends Box {
  element: SVGElement;
}

export interface BarChartBar {
  element: SVGElement;
  axisPosition: number;
  magnitude: number;
}

function getEffectiveAttribute(
  element: SVGElement,
  svg: SVGSVGElement,
  attribute: string,
): string | null {
  return element.getAttribute(attribute) ?? svg.getAttribute(attribute);
}

function hasVisibleFill(element: SVGElement, svg: SVGSVGElement): boolean {
  const fill = getEffectiveAttribute(element, svg, "fill");
  return fill !== "none" && fill !== "transparent";
}

function parseSvgNumber(value: string | null): number {
  return value === null ? Number.NaN : Number.parseFloat(value);
}

function parsePositiveBox(x: number, y: number, width: number, height: number): Box | null {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  return { x, y, width, height };
}

function isDonutSectorPath(path: SVGPathElement, svg: SVGSVGElement): boolean {
  if (!hasVisibleFill(path, svg)) {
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
  if (hasVisibleFill(circle, svg)) {
    return false;
  }

  const radius = Number(circle.getAttribute("r"));

  if (!Number.isFinite(radius) || radius <= 0) {
    return false;
  }

  const stroke = getEffectiveAttribute(circle, svg, "stroke");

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

export function getDonutChart(section: HTMLElement): {
  svg: SVGSVGElement;
  segments: SVGElement[];
} | null {
  const svgs = Array.from(section.querySelectorAll("svg"));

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

export async function expectDonutChart(section: HTMLElement, expectedSegments: number) {
  await waitFor(() => {
    const donutChart = getDonutChart(section);
    expect(donutChart).not.toBeNull();
    expect(donutChart!.svg).toBeVisible();
    expect(donutChart!.segments).toHaveLength(expectedSegments);
  });
}

function parseClosedPathBounds(d: string): Box | null {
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

    const isAbsolute = command === command.toUpperCase();
    const upperCommand = command.toUpperCase();

    switch (upperCommand) {
      case "M":
      case "L": {
        const dx = readNumber();
        const dy = readNumber();
        currentX = isAbsolute ? dx : currentX + dx;
        currentY = isAbsolute ? dy : currentY + dy;

        if (upperCommand === "M") {
          startX = currentX;
          startY = currentY;
          command = isAbsolute ? "L" : "l";
        }

        recordPoint(currentX, currentY);
        break;
      }
      case "H": {
        const dx = readNumber();
        currentX = isAbsolute ? dx : currentX + dx;
        recordPoint(currentX, currentY);
        break;
      }
      case "V": {
        const dy = readNumber();
        currentY = isAbsolute ? dy : currentY + dy;
        recordPoint(currentX, currentY);
        break;
      }
      case "A": {
        index += 5;
        const dx = readNumber();
        const dy = readNumber();
        currentX = isAbsolute ? dx : currentX + dx;
        currentY = isAbsolute ? dy : currentY + dy;
        recordPoint(currentX, currentY);
        break;
      }
      default:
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

  return parsePositiveBox(minX, minY, maxX - minX, maxY - minY);
}

function getBarRect(element: SVGElement, svg: SVGSVGElement): BarRect | null {
  if (element.closest("defs, clipPath, mask, pattern") !== null || !hasVisibleFill(element, svg)) {
    return null;
  }

  const tagName = element.tagName.toLowerCase();

  if (tagName === "rect") {
    const box = parsePositiveBox(
      parseSvgNumber(element.getAttribute("x") ?? "0"),
      parseSvgNumber(element.getAttribute("y") ?? "0"),
      parseSvgNumber(element.getAttribute("width")),
      parseSvgNumber(element.getAttribute("height")),
    );

    return box ? { element, ...box } : null;
  }

  if (tagName === "path") {
    const d = element.getAttribute("d") ?? "";

    if (!/[Zz]\s*$/.test(d)) {
      return null;
    }

    const attrBox = parsePositiveBox(
      parseSvgNumber(element.getAttribute("x")),
      parseSvgNumber(element.getAttribute("y")),
      parseSvgNumber(element.getAttribute("width")),
      parseSvgNumber(element.getAttribute("height")),
    );

    if (attrBox) {
      return { element, ...attrBox };
    }

    if (isDonutSectorPath(element as SVGPathElement, svg)) {
      return null;
    }

    const bounds = parseClosedPathBounds(d);
    return bounds ? { element, ...bounds } : null;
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

export function getBarChart(section: HTMLElement): {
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

export function expectBarChartMatchesHours(section: HTMLElement, hours: readonly number[]) {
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
