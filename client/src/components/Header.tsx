import { useEffect, useState } from "react";
import { SunMoon } from "lucide-react";
import { Link } from "react-router";

import { ROUTES } from "../utilities/routes";

type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "theme";

function getInitialTheme(): Theme {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

export default function Header() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function handleToggleTheme() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }

  return (
    <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface-container-low/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4">
        <Link
          to={ROUTES.home}
          className="inline-flex items-center rounded-md3-xs font-display text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Vantage
        </Link>
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={handleToggleTheme}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md3-full text-on-surface-variant transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface-variant)_8%,transparent)] hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface-variant)_12%,transparent)]"
        >
          <SunMoon aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
