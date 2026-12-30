import { SunMoon } from "lucide-react";
import { toggleTheme } from "../utilities/theme";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 dark:border-neutral-800 dark:bg-neutral-950">
      <a
        href="/"
        className="text-lg font-semibold text-blue-700 dark:text-white"
      >
        Vantage
      </a>
      <button
        type="button"
        aria-label="Change theme"
        onClick={toggleTheme}
        className="rounded p-2 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
      >
        <SunMoon aria-hidden="true" size={20} />
      </button>
    </header>
  );
}
