import { Link } from "react-router";
import { useTheme } from "../hooks/useTheme";
import { HOME_ROUTE } from "../utils/routes";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const nextThemeLabel = isDark ? "Light" : "Dark";

  return (
    <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface-container-low text-on-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link
          to={HOME_ROUTE}
          className="text-xl font-medium tracking-tight text-on-surface"
        >
          Vantage
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${nextThemeLabel.toLowerCase()} theme`}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          {isDark ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          )}
          <span>{nextThemeLabel}</span>
        </button>
      </div>
    </header>
  );
}
