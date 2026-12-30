import { describe, test } from "bun:test";

describe("api proxy", () => {
  test.todo("forward path without /api prefix to API_URL");

  describe("return from API", () => {
    test.todo("success status and body");
    test.todo("error status and body");
  });
});

describe("page", () => {
  test.todo("serve on repository path");
});
