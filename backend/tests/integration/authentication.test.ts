import { describe, test } from "bun:test";

describe("sign in with Google", () => {
  test.todo("redirect to Google consent page");

  describe("valid callback", () => {
    test.todo("redirect to home page with session cookie");

    test.todo("same user on returning sign in");
  });

  describe("no session on invalid callback", () => {
    test.todo("mismatched state");

    test.todo("denied consent");

    test.todo("rejected authorization code");
  });
});

describe("current user", () => {
  test.todo("signed in user details");

  describe("unauthorized response", () => {
    test.todo("missing session");

    test.todo("expired session");
  });
});

describe("sign out", () => {
  test.todo("revoke session and clear cookie");
});
