import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderAt } from "../utilities/Render";

const LOGIN = /log ?in/i;
const REGISTRATION = /regist/i;

beforeEach(async () => {
  await renderAt("/authentication");
});

afterEach(cleanup);

async function findForm(name: RegExp) {
  return within(await screen.findByRole("form", { name }));
}

async function followLink(name: RegExp) {
  await userEvent.click(await screen.findByRole("link", { name }));
}

describe("login form", () => {
  describe("input field", () => {
    test("username", async () => {
      const form = await findForm(LOGIN);

      expect(form.queryByRole("textbox", { name: /username/i })).not.toBeNull();
    });

    test("password", async () => {
      const form = await findForm(LOGIN);
      const input = form.getByLabelText(/^password/i);

      expect(input.getAttribute("type")).toBe("password");
    });
  });

  test("submit button", async () => {
    const form = await findForm(LOGIN);

    expect(form.queryByRole("button", { name: /submit/i })).not.toBeNull();
  });

  test("registration form link", async () => {
    await followLink(REGISTRATION);

    expect(await findForm(REGISTRATION)).not.toBeNull();
    expect(screen.queryByRole("form", { name: LOGIN })).toBeNull();
  });

  test("forgot password link", async () => {
    await findForm(LOGIN);

    expect(
      screen.queryByRole("link", { name: /forgot.*password/i }),
    ).not.toBeNull();
  });
});

describe("registration form", () => {
  beforeEach(async () => {
    await followLink(REGISTRATION);
  });

  describe("input field", () => {
    test("username", async () => {
      const form = await findForm(REGISTRATION);

      expect(form.queryByRole("textbox", { name: /username/i })).not.toBeNull();
    });

    test("password", async () => {
      const form = await findForm(REGISTRATION);
      const input = form.getByLabelText(/^password/i);

      expect(input.getAttribute("type")).toBe("password");
    });

    test("confirm password", async () => {
      const form = await findForm(REGISTRATION);
      const input = form.getByLabelText(/^confirm password/i);

      expect(input.getAttribute("type")).toBe("password");
    });

    test("email", async () => {
      const form = await findForm(REGISTRATION);

      expect(form.queryByRole("textbox", { name: /email/i })).not.toBeNull();
    });
  });

  test("submit button", async () => {
    const form = await findForm(REGISTRATION);

    expect(form.queryByRole("button", { name: /submit/i })).not.toBeNull();
  });

  test("login form link", async () => {
    await findForm(REGISTRATION);
    await followLink(LOGIN);

    expect(await findForm(LOGIN)).not.toBeNull();
    expect(screen.queryByRole("form", { name: REGISTRATION })).toBeNull();
  });
});
