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

describe("OAuth form", () => {
  test.todo("sign in to continue message")
  test.todo("continue with Google button")
});