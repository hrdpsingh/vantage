import { afterEach, beforeEach, spyOn, type Mock } from "bun:test";
import { mockGitHub } from "./utilities/mock-github";

const originalFetch = globalThis.fetch;
let fetchSpy: Mock<typeof fetch>;

beforeEach(() => {
  fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(mockGitHub, { preconnect: originalFetch.preconnect }),
  );
});

afterEach(() => {
  fetchSpy.mockRestore();
});
