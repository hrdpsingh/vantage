import { render } from "@testing-library/react";

export async function renderAt(path: string) {
  window.history.pushState({}, "", path);
  const { App } = await import("../../source/App");
  render(<App />);
}
