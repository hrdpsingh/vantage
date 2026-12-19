const SVG_PATH_TOKEN_PATTERN = /[MmLlHhVvAaZz]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;
const SVG_ARC_RADII_PATTERN =
  /[Aa]\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)[\s,]+([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)/g;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getEffectiveAttribute(
  element: SVGElement,
  svg: SVGSVGElement,
  attribute: string,
): string | null {
  return element.getAttribute(attribute) ?? svg.getAttribute(attribute);
}

export function hasVisibleFill(element: SVGElement, svg: SVGSVGElement): boolean {
  const fill = element.getAttribute("fill") || element.style.fill || svg.getAttribute("fill");
  return fill !== "none" && fill !== "transparent";
}

export function hasVisibleStroke(element: SVGElement, svg: SVGSVGElement): boolean {
  const stroke =
    element.getAttribute("stroke") || element.style.stroke || svg.getAttribute("stroke");

  if (!stroke || stroke === "none" || stroke === "transparent") {
    return false;
  }

  const strokeWidth = parseSvgNumber(
    element.getAttribute("stroke-width") ||
      element.style.strokeWidth ||
      svg.getAttribute("stroke-width"),
  );

  if (Number.isFinite(strokeWidth) && strokeWidth <= 0) {
    return false;
  }

  const strokeOpacity = parseSvgNumber(
    element.getAttribute("stroke-opacity") ||
      element.style.strokeOpacity ||
      svg.getAttribute("stroke-opacity"),
  );
  const opacity = parseSvgNumber(
    element.getAttribute("opacity") || element.style.opacity || svg.getAttribute("opacity"),
  );

  return (
    (!Number.isFinite(strokeOpacity) || strokeOpacity > 0) &&
    (!Number.isFinite(opacity) || opacity > 0)
  );
}

export function hasMultipleArcRadii(d: string): boolean {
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

export function parseSvgNumber(value: string | null | undefined): number {
  return value ? Number.parseFloat(value) : Number.NaN;
}

export function parsePositiveBox(x: number, y: number, width: number, height: number): Box | null {
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
    return null;
  }

  return { x, y, width, height };
}

export function parseElementBox(element: SVGElement, defaultOrigin = false): Box | null {
  const defaultCoord = defaultOrigin ? "0" : null;

  return parsePositiveBox(
    parseSvgNumber(element.getAttribute("x") ?? defaultCoord),
    parseSvgNumber(element.getAttribute("y") ?? defaultCoord),
    parseSvgNumber(element.getAttribute("width")),
    parseSvgNumber(element.getAttribute("height")),
  );
}

export function parseClosedPathBounds(d: string): Box | null {
  const tokens = d.match(SVG_PATH_TOKEN_PATTERN);

  if (!tokens?.length) {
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
    const nextCoord = (current: number) => {
      const value = Number(tokens[index++]);
      return isAbsolute ? value : current + value;
    };

    switch (upperCommand) {
      case "M":
      case "L":
        currentX = nextCoord(currentX);
        currentY = nextCoord(currentY);

        if (upperCommand === "M") {
          startX = currentX;
          startY = currentY;
          command = isAbsolute ? "L" : "l";
        }
        break;
      case "H":
        currentX = nextCoord(currentX);
        break;
      case "V":
        currentY = nextCoord(currentY);
        break;
      case "A":
        index += 5;
        currentX = nextCoord(currentX);
        currentY = nextCoord(currentY);
        break;
      default:
        return null;
    }

    xs.push(currentX);
    ys.push(currentY);
  }

  if (!closed || xs.length < 4 || ![...xs, ...ys].every(Number.isFinite)) {
    return null;
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return parsePositiveBox(minX, minY, maxX - minX, maxY - minY);
}
