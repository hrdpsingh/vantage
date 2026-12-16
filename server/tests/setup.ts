import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

export const mockServer = setupServer();

function isLocalhostRequest(frameData: unknown): boolean {
  if (
    typeof frameData !== "object" ||
    frameData === null ||
    !("request" in frameData) ||
    !(frameData.request instanceof Request)
  ) {
    return false;
  }

  const { hostname } = new URL(frameData.request.url);
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1";
}

beforeAll(() => {
  mockServer.listen({
    onUnhandledFrame({ frame, defaults }) {
      if (frame.protocol === "http" && isLocalhostRequest(frame.data)) {
        return;
      }

      defaults.error();
    },
  });
});

afterEach(() => {
  mockServer.resetHandlers();
});

afterAll(() => {
  mockServer.close();
});
