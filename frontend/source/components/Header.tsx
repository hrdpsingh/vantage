import { SunMoon, Telescope } from "lucide-react";
import { usePathname } from "../hooks/use-pathname";
import { toggleTheme } from "../utilities/theme";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
      <a
        href="/"
        className="flex items-center gap-2 font-serif text-lg font-semibold text-accent"
      >
        <Telescope aria-hidden="true" size={20} />
        Vantage
      </a>
      <div className="flex items-center gap-4">
        {pathname !== "/authentication" && (
          <a
            href="/authentication"
            className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-elevated transition-colors ease-out hover:bg-accent-hover"
          >
            Sign in
          </a>
        )}
        <button
          type="button"
          aria-label="Change theme"
          onClick={toggleTheme}
          className="cursor-pointer rounded-full p-2 text-muted transition-colors ease-out hover:bg-border hover:text-primary"
        >
          <SunMoon aria-hidden="true" size={20} />
        </button>
      </div>
    </header>
  );
}
