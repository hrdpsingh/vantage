import { expect } from "vitest";

import { isDonutSectorPath } from "./donutChart";
import {
  type Box,
  hasVisibleFill,
  parseClosedPathBounds,
  parseElementBox,
  parseSvgNumber,
} from "./svg";

const ICON_MAX_SIZE = 32;
const BACKGROUND_RECT_RATIO = 0.85;
const BASELINE_ALIGNMENT_TOLERANCE = 2;
const RATIO_TOLERANCE = 0.1;

interface BarRect extends Box {
  element: SVGElement;
}

export interface BarChartBar {
  element: SVGElement;
  axisPosition: number;
  magnitude: number;
}

function isIconSvg(width: number, height: number): boolean {
  return (
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    width <= ICON_MAX_SIZE &&
    height <= ICON_MAX_SIZE
  );
}

function isBackgroundRect(rect: Box, svgWidth: number, svgHeight: number): boolean {
  return (
    Number.isFinite(svgWidth) &&
    Number.isFinite(svgHeight) &&
    rect.width >= svgWidth * BACKGROUND_RECT_RATIO &&
    rect.height >= svgHeight * BACKGROUND_RECT_RATIO
  );
}

function getBarRect(element: SVGElement, svg: SVGSVGElement): BarRect | null {
  if (element.closest("defs, clipPath, mask, pattern") !== null || !hasVisibleFill(element, svg)) {
    return null;
  }

  const tagName = element.tagName.toLowerCase();

  if (tagName === "rect") {
    const box = parseElementBox(element, true);
    return box ? { element, ...box } : null;
  }

  if (tagName === "path") {
    const d = element.getAttribute("d") ?? "";

    if (!/[Zz]\s*$/.test(d)) {
      return null;
    }

    const attrBox = parseElementBox(element);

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
    const aligned = rects.filter(
      (rect) => Math.abs(getBaseline(rect) - anchorBaseline) <= BASELINE_ALIGNMENT_TOLERANCE,
    );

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
  for (const svg of section.querySelectorAll("svg")) {
    const svgWidth = parseSvgNumber(svg.getAttribute("width"));
    const svgHeight = parseSvgNumber(svg.getAttribute("height"));

    if (isIconSvg(svgWidth, svgHeight)) {
      continue;
    }

    const candidates = Array.from(svg.querySelectorAll<SVGElement>("rect, path"))
      .map((element) => getBarRect(element, svg))
      .filter(
        (rect): rect is BarRect => rect !== null && !isBackgroundRect(rect, svgWidth, svgHeight),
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

export function expectBarChartMatchesValues(section: HTMLElement, values: readonly number[]) {
  const nonZeroValues = values.filter((value) => value > 0);
  const barChart = getBarChart(section);

  if (nonZeroValues.length === 0) {
    expect(barChart?.bars ?? []).toHaveLength(0);
    return null;
  }

  expect(barChart).not.toBeNull();
  expect(barChart!.svg).toBeVisible();
  expect(barChart!.bars).toHaveLength(nonZeroValues.length);

  const maxValue = Math.max(...nonZeroValues);
  const maxBar = barChart!.bars[nonZeroValues.indexOf(maxValue)]!;

  expect(maxBar.magnitude).toBeGreaterThan(0);

  for (let index = 0; index < nonZeroValues.length; index += 1) {
    const currentBar = barChart!.bars[index]!;
    const currentValue = nonZeroValues[index]!;

    if (index > 0) {
      expect(currentBar.axisPosition).toBeGreaterThan(barChart!.bars[index - 1]!.axisPosition);
    }

    expect(currentBar.magnitude).toBeGreaterThan(0);

    const expectedRatio = currentValue / maxValue;
    const actualRatio = currentBar.magnitude / maxBar.magnitude;

    expect(Math.abs(actualRatio - expectedRatio)).toBeLessThan(RATIO_TOLERANCE);
  }

  return barChart!;
}
