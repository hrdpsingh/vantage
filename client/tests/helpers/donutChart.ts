import { waitFor } from "@testing-library/react";
import { expect } from "vitest";

import { getEffectiveAttribute, hasMultipleArcRadii, hasVisibleFill, parseSvgNumber } from "./svg";

function isDonutSectorPath(path: SVGPathElement, svg: SVGSVGElement): boolean {
  return hasVisibleFill(path, svg) && hasMultipleArcRadii(path.getAttribute("d") ?? "");
}

function hasStrokeDashArray(circle: SVGCircleElement): boolean {
  return Boolean(circle.getAttribute("stroke-dasharray") || circle.style.strokeDasharray);
}

function isDonutRingCircle(circle: SVGCircleElement, svg: SVGSVGElement): boolean {
  const radius = parseSvgNumber(circle.getAttribute("r"));
  const stroke = getEffectiveAttribute(circle, svg, "stroke");

  if (
    hasVisibleFill(circle, svg) ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    !stroke ||
    stroke === "none" ||
    stroke === "transparent" ||
    stroke === "currentColor"
  ) {
    return false;
  }

  const strokeWidth = parseSvgNumber(
    circle.getAttribute("stroke-width") ||
      circle.style.strokeWidth ||
      svg.getAttribute("stroke-width"),
  );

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
      return { svg, segments: dashedCircles.length > 0 ? dashedCircles : ringCircles };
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
