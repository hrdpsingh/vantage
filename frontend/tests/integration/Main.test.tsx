import { afterEach, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { act, within } from "@testing-library/react";

const INDEX_PATH = join(import.meta.dir, "../../source/index.html");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("entry point", () => {
  test("renders app into root element of index.html", async () => {
    const html = await Bun.file(INDEX_PATH).text();
    const page = new DOMParser().parseFromString(html, "text/html");
    for (const script of page.querySelectorAll("script")) {
      script.remove();
    }
    document.body.innerHTML = page.body.innerHTML;
    window.history.pushState({}, "", "/");

    const root = document.getElementById("root");
    expect(root).not.toBeNull();

    await act(async () => {
      await import("../../source/Main");
    });

    const app = within(root as HTMLElement);
    expect(app.queryByRole("banner")).not.toBeNull();
    expect(app.queryByRole("main")).not.toBeNull();
  });
});
