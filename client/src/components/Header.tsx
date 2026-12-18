import { Link } from "react-router";

import { ROUTES } from "../utilities/routes";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface-container-low/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center">
        <Link
          to={ROUTES.home}
          className="inline-flex items-center rounded-md3-xs font-display text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Vantage
        </Link>
      </div>
    </header>
  );
}
