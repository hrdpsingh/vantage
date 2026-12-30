import { spyOn } from "bun:test";

class FakeResizeObserver implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom performs no layout, so charts would measure zero and render nothing.
export function mockLayout() {
  globalThis.ResizeObserver ??= FakeResizeObserver;

  spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(800);
  spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(400);
}
