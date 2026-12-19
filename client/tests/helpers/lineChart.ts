import { expect } from "vitest";

import { hasVisibleFill, hasVisibleStroke, parseSvgNumber } from "./svg";

const ICON_MAX_SIZE = 32;
const CURVE_DEVIATION_EPSILON = 0.25;
const RATIO_TOLERANCE = 0.05;
const SVG_LINE_PATH_TOKEN_PATTERN =
  /[MmLlHhVvCcSsQqTtAaZz]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;

export interface LineChartPoint {
  x: number;
  y: number;
}

export interface LineChart {
  svg: SVGSVGElement;
  path: SVGPathElement;
  points: LineChartPoint[];
  curveSegmentCount: number;
  hasNonCollinearCurve: boolean;
}

interface ParsedLinePath {
  points: LineChartPoint[];
  curveSegmentCount: number;
  hasNonCollinearCurve: boolean;
}

function isIconSvg(svg: SVGSVGElement): boolean {
  const svgWidth = parseSvgNumber(svg.getAttribute("width"));
  const svgHeight = parseSvgNumber(svg.getAttribute("height"));

  if (Number.isFinite(svgWidth) && Number.isFinite(svgHeight)) {
    return svgWidth <= ICON_MAX_SIZE && svgHeight <= ICON_MAX_SIZE;
  }

  const viewBox = svg.getAttribute("viewBox");

  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number);

    if (parts.length === 4 && parts.every(Number.isFinite)) {
      return parts[2]! <= ICON_MAX_SIZE && parts[3]! <= ICON_MAX_SIZE;
    }
  }

  return false;
}

function pointToChordDistance(
  point: LineChartPoint,
  start: LineChartPoint,
  end: LineChartPoint,
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);

  if (length === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }

  return Math.abs(dx * (point.y - start.y) - dy * (point.x - start.x)) / length;
}

function reflectControlPoint(
  control: LineChartPoint | null,
  originX: number,
  originY: number,
): LineChartPoint {
  return control
    ? { x: 2 * originX - control.x, y: 2 * originY - control.y }
    : { x: originX, y: originY };
}

function parseLinePath(d: string): ParsedLinePath | null {
  const tokens = d.match(SVG_LINE_PATH_TOKEN_PATTERN);

  if (!tokens?.length) {
    return null;
  }

  let index = 0;
  let command = "";
  let currentX = 0;
  let currentY = 0;
  let subpathCount = 0;
  let closed = false;
  let curveSegmentCount = 0;
  let hasNonCollinearCurve = false;
  let lastCubicControl: LineChartPoint | null = null;
  let lastQuadraticControl: LineChartPoint | null = null;
  const points: LineChartPoint[] = [];

  const readNumber = (): number => {
    const token = tokens[index++];
    return token === undefined ? Number.NaN : Number(token);
  };

  const recordCurve = (
    start: LineChartPoint,
    controls: readonly LineChartPoint[],
    end: LineChartPoint,
  ) => {
    curveSegmentCount += 1;

    if (
      !hasNonCollinearCurve &&
      controls.some(
        (control) => pointToChordDistance(control, start, end) > CURVE_DEVIATION_EPSILON,
      )
    ) {
      hasNonCollinearCurve = true;
    }
  };

  while (index < tokens.length) {
    const token = tokens[index]!;

    if (/^[MmLlHhVvCcSsQqTtAaZz]$/.test(token)) {
      command = token;
      index += 1;

      if (command === "Z" || command === "z") {
        closed = true;
      }

      continue;
    }

    if (!command) {
      return null;
    }

    const isAbsolute = command === command.toUpperCase();
    const upperCommand = command.toUpperCase();
    const originX = currentX;
    const originY = currentY;
    const resolveCoord = (value: number, origin: number) => (isAbsolute ? value : origin + value);

    switch (upperCommand) {
      case "M": {
        subpathCount += 1;
        if (subpathCount > 1) {
          return null;
        }
        currentX = resolveCoord(readNumber(), originX);
        currentY = resolveCoord(readNumber(), originY);
        points.push({ x: currentX, y: currentY });
        lastCubicControl = null;
        lastQuadraticControl = null;
        command = isAbsolute ? "L" : "l";
        break;
      }
      case "L": {
        currentX = resolveCoord(readNumber(), originX);
        currentY = resolveCoord(readNumber(), originY);
        points.push({ x: currentX, y: currentY });
        lastCubicControl = null;
        lastQuadraticControl = null;
        break;
      }
      case "H": {
        currentX = resolveCoord(readNumber(), originX);
        points.push({ x: currentX, y: currentY });
        lastCubicControl = null;
        lastQuadraticControl = null;
        break;
      }
      case "V": {
        currentY = resolveCoord(readNumber(), originY);
        points.push({ x: currentX, y: currentY });
        lastCubicControl = null;
        lastQuadraticControl = null;
        break;
      }
      case "C": {
        const cp1 = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        const cp2 = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        const end = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        recordCurve({ x: originX, y: originY }, [cp1, cp2], end);
        currentX = end.x;
        currentY = end.y;
        points.push(end);
        lastCubicControl = cp2;
        lastQuadraticControl = null;
        break;
      }
      case "S": {
        const cp1 = reflectControlPoint(lastCubicControl, originX, originY);
        const cp2 = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        const end = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        recordCurve({ x: originX, y: originY }, [cp1, cp2], end);
        currentX = end.x;
        currentY = end.y;
        points.push(end);
        lastCubicControl = cp2;
        lastQuadraticControl = null;
        break;
      }
      case "Q": {
        const cp1 = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        const end = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        recordCurve({ x: originX, y: originY }, [cp1], end);
        currentX = end.x;
        currentY = end.y;
        points.push(end);
        lastQuadraticControl = cp1;
        lastCubicControl = null;
        break;
      }
      case "T": {
        const cp1 = reflectControlPoint(lastQuadraticControl, originX, originY);
        const end = {
          x: resolveCoord(readNumber(), originX),
          y: resolveCoord(readNumber(), originY),
        };
        recordCurve({ x: originX, y: originY }, [cp1], end);
        currentX = end.x;
        currentY = end.y;
        points.push(end);
        lastQuadraticControl = cp1;
        lastCubicControl = null;
        break;
      }
      default:
        return null;
    }

    if (!Number.isFinite(currentX) || !Number.isFinite(currentY)) {
      return null;
    }
  }

  if (closed || points.length < 2) {
    return null;
  }

  for (let pointIndex = 1; pointIndex < points.length; pointIndex += 1) {
    if (points[pointIndex]!.x <= points[pointIndex - 1]!.x) {
      return null;
    }
  }

  return { points, curveSegmentCount, hasNonCollinearCurve };
}

export function getLineChart(section: HTMLElement): LineChart | null {
  let bestCandidate: LineChart | null = null;

  for (const svg of section.querySelectorAll("svg")) {
    if (isIconSvg(svg)) {
      continue;
    }

    for (const path of svg.querySelectorAll("path")) {
      if (
        path.closest("defs, clipPath, mask, pattern") !== null ||
        hasVisibleFill(path, svg) ||
        !hasVisibleStroke(path, svg)
      ) {
        continue;
      }

      const parsed = parseLinePath(path.getAttribute("d") ?? "");

      if (!parsed) {
        continue;
      }

      const candidate: LineChart = { svg, path, ...parsed };

      if (
        !bestCandidate ||
        candidate.points.length > bestCandidate.points.length ||
        (candidate.points.length === bestCandidate.points.length &&
          candidate.curveSegmentCount > bestCandidate.curveSegmentCount)
      ) {
        bestCandidate = candidate;
      }
    }
  }

  return bestCandidate;
}

export function expectCurvedLineChartMatchesValues(
  section: HTMLElement,
  values: readonly number[],
): LineChart {
  const lineChart = getLineChart(section);

  expect(lineChart).not.toBeNull();
  expect(lineChart!.svg).toBeVisible();
  expect(lineChart!.points).toHaveLength(values.length);
  expect(lineChart!.curveSegmentCount).toBeGreaterThan(0);

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  if (maxValue > minValue) {
    expect(lineChart!.hasNonCollinearCurve).toBe(true);

    const yAtMax = lineChart!.points[values.indexOf(maxValue)]!.y;
    const yAtMin = lineChart!.points[values.indexOf(minValue)]!.y;
    const ySpan = yAtMin - yAtMax;

    expect(ySpan).toBeGreaterThan(0);

    values.forEach((value, index) => {
      const expectedNormalized = (value - minValue) / (maxValue - minValue);
      const actualNormalized = (yAtMin - lineChart!.points[index]!.y) / ySpan;

      expect(Math.abs(actualNormalized - expectedNormalized)).toBeLessThan(RATIO_TOLERANCE);
    });
  }

  return lineChart!;
}
