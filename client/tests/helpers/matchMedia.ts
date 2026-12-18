import { vi } from "vitest";

export function createMatchMedia(
  matches: (query: string) => boolean = () => false,
): typeof window.matchMedia {
  return vi.fn((query: string) => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}
