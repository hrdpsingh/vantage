const DEFAULT_OBSERVER_WIDTH = 400;
const DEFAULT_OBSERVER_HEIGHT = 300;

const DEFAULT_RECT = {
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

const DEFAULT_BOX_SIZE = [
  { blockSize: DEFAULT_OBSERVER_HEIGHT, inlineSize: DEFAULT_OBSERVER_WIDTH },
];

export function createResizeObserver(): typeof ResizeObserver {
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

        this.callback(
          [
            {
              target,
              contentRect: DEFAULT_RECT,
              borderBoxSize: DEFAULT_BOX_SIZE,
              contentBoxSize: DEFAULT_BOX_SIZE,
              devicePixelContentBoxSize: DEFAULT_BOX_SIZE,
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
