import { expect } from "vitest";

import {
  type Box,
  hasMultipleArcRadii,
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

function getBarBox(element: SVGElement, svg: SVGSVGElement): Box | null {
  if (element.closest("defs, clipPath, mask, pattern") !== null || !hasVisibleFill(element, svg)) {
    return null;
  }

  const tagName = element.tagName.toLowerCase();

  if (tagName === "rect") {
    return parseElementBox(element, true);
  }

  if (tagName !== "path") {
    return null;
  }

  const d = element.getAttribute("d") ?? "";

  if (!/[Zz]\s*$/.test(d)) {
    return null;
  }

  return parseElementBox(element) ?? (hasMultipleArcRadii(d) ? null : parseClosedPathBounds(d));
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
    const hasSvgSize = Number.isFinite(svgWidth) && Number.isFinite(svgHeight);

    if (hasSvgSize && svgWidth <= ICON_MAX_SIZE && svgHeight <= ICON_MAX_SIZE) {
      continue;
    }

    const candidates: BarRect[] = [];

    for (const element of svg.querySelectorAll<SVGElement>("rect, path")) {
      const box = getBarBox(element, svg);

      if (
        box &&
        (!hasSvgSize ||
          box.width < svgWidth * BACKGROUND_RECT_RATIO ||
          box.height < svgHeight * BACKGROUND_RECT_RATIO)
      ) {
        candidates.push({ element, ...box });
      }
    }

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
  const maxMagnitude = barChart!.bars[nonZeroValues.indexOf(maxValue)]!.magnitude;

  expect(maxMagnitude).toBeGreaterThan(0);

  barChart!.bars.forEach((bar, index) => {
    if (index > 0) {
      expect(bar.axisPosition).toBeGreaterThan(barChart!.bars[index - 1]!.axisPosition);
    }

    expect(bar.magnitude).toBeGreaterThan(0);
    expect(Math.abs(bar.magnitude / maxMagnitude - nonZeroValues[index]! / maxValue)).toBeLessThan(
      RATIO_TOLERANCE,
    );
  });

  return barChart!;
}
