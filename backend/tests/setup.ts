import { afterEach, beforeEach, mock } from "bun:test";
import { mockGitHub } from "./utilities/github-mock";

beforeEach(() => {
  mockGitHub();
});

afterEach(() => {
  mock.restore();
});
