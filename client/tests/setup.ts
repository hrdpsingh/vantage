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

function createDefaultResizeObserver(): typeof ResizeObserver {
  return class DefaultResizeObserver implements ResizeObserver {
    private readonly callback: ResizeObserverCallback;
    private readonly observedTargets = new Set<Element>();

    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }

    observe(target: Element) {
      this.observedTargets.add(target);

      queueMicrotask(() => {
        if (!this.observedTargets.has(target)) {
          return;
        }

        const rect = {
          x: 0,
          y: 0,
          width: 400,
          height: 300,
          top: 0,
          right: 400,
          bottom: 300,
          left: 0,
          toJSON: () => ({}),
        } as DOMRectReadOnly;

        this.callback(
          [
            {
              target,
              contentRect: rect,
              borderBoxSize: [{ blockSize: 300, inlineSize: 400 }],
              contentBoxSize: [{ blockSize: 300, inlineSize: 400 }],
              devicePixelContentBoxSize: [{ blockSize: 300, inlineSize: 400 }],
            },
          ],
          this,
        );
      });
    }

    unobserve(target: Element) {
      this.observedTargets.delete(target);
    }

    disconnect() {
      this.observedTargets.clear();
    }
  };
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

  if (typeof window !== "undefined" && typeof window.ResizeObserver !== "function") {
    Object.defineProperty(window, "ResizeObserver", {
      writable: true,
      configurable: true,
      value: createDefaultResizeObserver(),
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
