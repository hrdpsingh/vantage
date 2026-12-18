import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { server } from "./helpers/msw";

function createDefaultMatchMedia(): typeof window.matchMedia {
  return (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
}

beforeAll(() => {
  server.listen();

  if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: createDefaultMatchMedia(),
    });
  }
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
