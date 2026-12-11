import { Link } from "react-router";
import { HOME_ROUTE } from "../utils/routes";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface-container-low text-on-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link
          to={HOME_ROUTE}
          className="text-xl font-medium tracking-tight text-on-surface"
        >
          Vantage
        </Link>
      </div>
    </header>
  );
}
