import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { createMatchMedia } from "./helpers/matchMedia";
import { server } from "./helpers/msw";
import { createResizeObserver } from "./helpers/resizeObserver";

function defineWindowFallback<K extends "matchMedia" | "ResizeObserver">(
  property: K,
  createValue: () => (typeof window)[K],
) {
  if (typeof window !== "undefined" && typeof window[property] !== "function") {
    Object.defineProperty(window, property, {
      writable: true,
      configurable: true,
      value: createValue(),
    });
  }
}

beforeAll(() => {
  server.listen();
  defineWindowFallback("matchMedia", createMatchMedia);
  defineWindowFallback("ResizeObserver", createResizeObserver);
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.unstubAllGlobals();

  if (typeof document !== "undefined") {
    document.documentElement.removeAttribute("data-theme");
  }

  if (typeof window !== "undefined") {
    window.localStorage.clear();
  }
});

afterAll(() => {
  server.close();
});
