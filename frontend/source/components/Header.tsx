import { SunMoon, Telescope } from "lucide-react";
import { toggleTheme } from "../utilities/theme";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
      <a
        href="/"
        className="flex items-center gap-2 font-serif text-lg font-semibold text-accent"
      >
        <Telescope aria-hidden="true" size={20} />
        Vantage
      </a>
      <button
        type="button"
        aria-label="Change theme"
        onClick={toggleTheme}
        className="rounded-full p-2 text-muted transition-colors ease-out hover:bg-border hover:text-primary"
      >
        <SunMoon aria-hidden="true" size={20} />
      </button>
    </header>
  );
}
