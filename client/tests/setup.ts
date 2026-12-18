import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { createMatchMedia } from "./helpers/matchMedia";
import { server } from "./helpers/msw";

const DEFAULT_OBSERVER_WIDTH = 400;
const DEFAULT_OBSERVER_HEIGHT = 300;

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
          width: DEFAULT_OBSERVER_WIDTH,
          height: DEFAULT_OBSERVER_HEIGHT,
          top: 0,
          right: DEFAULT_OBSERVER_WIDTH,
          bottom: DEFAULT_OBSERVER_HEIGHT,
          left: 0,
          toJSON: () => ({}),
        } as DOMRectReadOnly;
        const boxSize = [
          { blockSize: DEFAULT_OBSERVER_HEIGHT, inlineSize: DEFAULT_OBSERVER_WIDTH },
        ];

        this.callback(
          [
            {
              target,
              contentRect: rect,
              borderBoxSize: boxSize,
              contentBoxSize: boxSize,
              devicePixelContentBoxSize: boxSize,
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
  defineWindowFallback("ResizeObserver", createDefaultResizeObserver);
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
