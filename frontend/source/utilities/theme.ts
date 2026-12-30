const STORAGE_KEY = "theme";

export function restoreTheme(): void {
  const theme = localStorage.getItem(STORAGE_KEY);

  if (theme) {
    document.documentElement.dataset.theme = theme;
  }
}

export function toggleTheme(): void {
  const root = document.documentElement;
  const current =
    root.dataset.theme ??
    (window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light");
  const next = current === "dark" ? "light" : "dark";

  root.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
}
