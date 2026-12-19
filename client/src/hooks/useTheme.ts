import { useEffect, useState } from "react";

type ResolvedTheme = "light" | "dark";
export type ThemeOption = ResolvedTheme | "system";

const THEME_STORAGE_KEY = "theme";
const DARK_COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";
const THEME_OPTIONS: readonly ThemeOption[] = ["system", "light", "dark"];

function getInitialTheme(): ThemeOption {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme === "light" || storedTheme === "dark" || storedTheme === "system") {
    return storedTheme;
  }

  return "system";
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia?.(DARK_COLOR_SCHEME_QUERY)?.matches ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeOption>(getInitialTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.(DARK_COLOR_SCHEME_QUERY);
    if (!mediaQuery) {
      return;
    }

    function handleChange(event: MediaQueryListEvent) {
      setSystemTheme(event.matches ? "dark" : "light");
    }

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  function toggleTheme() {
    const nextTheme = THEME_OPTIONS[(THEME_OPTIONS.indexOf(theme) + 1) % THEME_OPTIONS.length]!;
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }

  return { theme, toggleTheme };
}
