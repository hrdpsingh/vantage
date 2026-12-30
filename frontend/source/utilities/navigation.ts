export function navigate(path: string): void {
  window.history.pushState({}, "", path);
  // The browser only announces back and forward navigation by itself.
  window.dispatchEvent(new PopStateEvent("popstate"));
}
