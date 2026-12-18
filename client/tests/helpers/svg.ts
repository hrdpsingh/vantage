const SVG_PATH_TOKEN_PATTERN = /[MmLlHhVvAaZz]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;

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
  const fill = getEffectiveAttribute(element, svg, "fill");
  return fill !== "none" && fill !== "transparent";
}

export function parseSvgNumber(value: string | null): number {
  return value === null ? Number.NaN : Number.parseFloat(value);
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

  const resolveCoord = (current: number, value: number, isAbsolute: boolean) =>
    isAbsolute ? value : current + value;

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
        currentX = resolveCoord(currentX, readNumber(), isAbsolute);
        currentY = resolveCoord(currentY, readNumber(), isAbsolute);

        if (upperCommand === "M") {
          startX = currentX;
          startY = currentY;
          command = isAbsolute ? "L" : "l";
        }

        recordPoint(currentX, currentY);
        break;
      }
      case "H": {
        currentX = resolveCoord(currentX, readNumber(), isAbsolute);
        recordPoint(currentX, currentY);
        break;
      }
      case "V": {
        currentY = resolveCoord(currentY, readNumber(), isAbsolute);
        recordPoint(currentX, currentY);
        break;
      }
      case "A": {
        index += 5;
        currentX = resolveCoord(currentX, readNumber(), isAbsolute);
        currentY = resolveCoord(currentY, readNumber(), isAbsolute);
        recordPoint(currentX, currentY);
        break;
      }
      default:
        return null;
    }
  }

  if (!closed || xs.length < 4 || !xs.every(Number.isFinite) || !ys.every(Number.isFinite)) {
    return null;
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return parsePositiveBox(minX, minY, maxX - minX, maxY - minY);
}
