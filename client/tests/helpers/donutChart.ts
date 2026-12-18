import { waitFor } from "@testing-library/react";
import { expect } from "vitest";

import { getEffectiveAttribute, hasVisibleFill } from "./svg";

const SVG_ARC_RADII_PATTERN =
  /[Aa]\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)[\s,]+([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)/g;

export function isDonutSectorPath(path: SVGPathElement, svg: SVGSVGElement): boolean {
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
    circle.getAttribute("stroke-width") ||
    circle.style.strokeWidth ||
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
  for (const svg of section.querySelectorAll("svg")) {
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
